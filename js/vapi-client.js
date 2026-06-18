/*******************************************************************************
 
 µBlock - a browser extension to block requests.
 Copyright (C) 2014 The µBlock authors
 
 This program is free software: you can redistribute it and/or modify
 it under the terms of the GNU General Public License as published by
 the Free Software Foundation, either version 3 of the License, or
 (at your option) any later version.
 
 This program is distributed in the hope that it will be useful,
 but WITHOUT ANY WARRANTY; without even the implied warranty of
 MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 GNU General Public License for more details.
 
 You should have received a copy of the GNU General Public License
 along with this program.  If not, see {http://www.gnu.org/licenses/}.
 
 Home: https://github.com/gorhill/uBlock
 */

// For non background pages

/******************************************************************************/

(function (self) {

    'use strict';

    /******************************************************************************/

    var vAPI = self.vAPI = self.vAPI || {};
    var chrome = self.chrome;

// https://github.com/chrisaljoudi/uBlock/issues/456
// Already injected?
    if (vAPI.vapiClientInjected) {
	//console.debug('vapi-client.js already injected: skipping.');
	return;
    }

    vAPI.vapiClientInjected = true;
    vAPI.sessionId = String.fromCharCode(Date.now() % 26 + 97) +
	    Math.random().toString(36).slice(2);
    vAPI.chrome = true;

    /******************************************************************************/

    vAPI.setTimeout = vAPI.setTimeout || self.setTimeout.bind(self);

    /******************************************************************************/

    vAPI.shutdown = (function () {
	var jobs = [];

	var add = function (job) {
	    jobs.push(job);
	};

	var exec = function () {
	    //console.debug('Shutting down...');
	    var job;
	    while (job = jobs.pop()) {
		job();
	    }
	};

	return {
	    add: add,
	    exec: exec
	};
    })();

    /******************************************************************************/

    vAPI.messaging = {
	port: null,
	channels: {},
	pending: {},
	pendingCount: 0,
	auxProcessId: 1,
	setup: function () {
	    try {
		this.port = chrome.runtime.connect({name: vAPI.sessionId});
	    } catch (ex) {
	    }
	    if (this.port === null) {
		//console.error("uBlock> Can't patch things up. It's over.");
		vAPI.shutdown.exec();
		return false;
	    }
	    this.port.onMessage.addListener(messagingConnector);
	    // MV3 service worker may be unloaded and reloaded at any time,
	    // which invalidates the existing port. Listen for the disconnect
	    // event so we can clean up state and reconnect on the next send,
	    // otherwise content scripts throw "Extension context invalidated".
	    this.port.onDisconnect.addListener(function () {
	        vAPI.messaging.port = null;
	    });
	    return true;
	},
	close: function () {
	    var port = this.port;
	    if (port === null) {
		return;
	    }
	    this.port = null;
	    port.disconnect();
	    port.onMessage.removeListener(messagingConnector);
	    this.channels = {};
	    // service pending callbacks
	    var pending = this.pending, listener;
	    this.pending = {};
	    this.pendingCount = 0;
	    for (var auxId in pending) {
		if (this.pending.hasOwnProperty(auxId)) {
		    listener = pending[auxId];
		    if (typeof listener === 'function') {
			listener(null);
		    }
		}
	    }
	},
	channel: function (channelName, callback) {
	    if (!channelName) {
		return;
	    }
	    var channel = this.channels[channelName];
	    if (channel instanceof MessagingChannel) {
		channel.addListener(callback);
		channel.refCount += 1;
	    } else {
		channel = this.channels[channelName] = new MessagingChannel(channelName, callback);
	    }
	    return channel;
	}
    };

    /******************************************************************************/

    var messagingConnector = function (details) {
	if (!details) {
	    return;
	}

	var messaging = vAPI.messaging;
	var channels = messaging.channels;
	var channel;

	// Sent to all channels
	if (details.broadcast === true && !details.channelName) {
	    for (channel in channels) {
		if (channels[channel] instanceof MessagingChannel === false) {
		    continue;
		}
		channels[channel].sendToListeners(details.msg);
	    }
	    return;
	}

	// Response to specific message previously sent
	if (details.auxProcessId) {
	    var listener = messaging.pending[details.auxProcessId];
	    delete messaging.pending[details.auxProcessId];
	    delete details.auxProcessId; // TODO: why?
	    if (listener) {
		messaging.pendingCount -= 1;
		listener(details.msg);
		return;
	    }
	}

	// Sent to a specific channel
	var response;
	channel = channels[details.channelName];
	if (channel instanceof MessagingChannel) {
	    response = channel.sendToListeners(details.msg);
	}

	// Respond back if required
	if (details.mainProcessId !== undefined) {
	    messaging.port.postMessage({
		mainProcessId: details.mainProcessId,
		msg: response
	    });
	}
    };

    /******************************************************************************/

    var MessagingChannel = function (name, listener) {
	this.channelName = name;
	this.listeners = typeof listener === 'function' ? [listener] : [];
	this.refCount = 1;
	if (typeof listener === 'function') {
	    var messaging = vAPI.messaging;
	    if (messaging.port === null) {
		messaging.setup();
	    }
	}
    };

    MessagingChannel.prototype.send = function (message, callback) {
	this.sendTo(message, undefined, undefined, callback);
    };

    MessagingChannel.prototype.sendTo = function (message, toTabId, toChannel, callback) {
	var messaging = vAPI.messaging;
	// Too large a gap between the last request and the last response means
	// the main process is no longer reachable: memory leaks and bad
	// performance become a risk -- especially for long-lived, dynamic
	// pages. Guard against this.
	if (messaging.pendingCount > 25) {
	    //console.error('uBlock> Sigh. Main process is sulking. Will try to patch things up.');
	    messaging.close();
	}
	// MV3: if the cached port is stale (e.g. service worker was reloaded),
	// `port` is not null but `postMessage` will throw
	// "Extension context invalidated". Detect this and reconnect.
	var attempt = 0;
	while ( true ) {
	    if (messaging.port === null) {
	        if (messaging.setup() === false) {
	            if (typeof callback === 'function') {
	                callback();
	            }
	            return;
	        }
	    }
	    var auxProcessId;
	    if (callback) {
	        auxProcessId = messaging.auxProcessId++;
	        messaging.pending[auxProcessId] = callback;
	        messaging.pendingCount += 1;
	    }
	    try {
	        messaging.port.postMessage({
	            channelName: this.channelName,
	            auxProcessId: auxProcessId,
	            toTabId: toTabId,
	            toChannel: toChannel,
	            msg: message
	        });
	        return;
	    } catch (e) {
	        // Port is no longer usable. Drop it and retry once with a fresh
	        // connection; bail out on a second failure to avoid an infinite loop.
	        messaging.port = null;
	        messaging.pending = {};
	        messaging.pendingCount = 0;
	        attempt += 1;
	        if (attempt > 1) {
	            if (typeof callback === 'function') {
	                callback();
	            }
	            return;
	        }
	    }
	}
    };

    MessagingChannel.prototype.close = function () {
	this.refCount -= 1;
	if (this.refCount !== 0) {
	    return;
	}
	var messaging = vAPI.messaging;
	delete messaging.channels[this.channelName];
	if (Object.keys(messaging.channels).length === 0) {
	    messaging.close();
	}
    };

    MessagingChannel.prototype.addListener = function (callback) {
	if (typeof callback !== 'function') {
	    return;
	}
	if (this.listeners.indexOf(callback) !== -1) {
	    throw new Error('Duplicate listener.');
	}
	this.listeners.push(callback);
	var messaging = vAPI.messaging;
	if (messaging.port === null) {
	    messaging.setup();
	}
    };

    MessagingChannel.prototype.removeListener = function (callback) {
	if (typeof callback !== 'function') {
	    return;
	}
	var pos = this.listeners.indexOf(callback);
	if (pos === -1) {
	    throw new Error('Listener not found.');
	}
	this.listeners.splice(pos, 1);
    };

    MessagingChannel.prototype.removeAllListeners = function () {
	this.listeners = [];
    };

    MessagingChannel.prototype.sendToListeners = function (msg) {
	var response;
	var listeners = this.listeners;
	for (var i = 0, n = listeners.length; i < n; i++) {
	    response = listeners[i](msg);
	    if (response !== undefined) {
		break;
	    }
	}
	return response;
    };

// https://www.youtube.com/watch?v=rT5zCHn0tsg
// https://www.youtube.com/watch?v=E-jS4e3zacI

    /******************************************************************************/

// No need to have vAPI client linger around after shutdown if
// we are not a top window (because element picker can still
// be injected in top window).
    if (window !== window.top) {
	vAPI.shutdown.add(function () {
	    vAPI = null;
	});
    }

    /******************************************************************************/

})(this);

/******************************************************************************/
