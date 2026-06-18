//(function () {

var stuartglobal = 9;
'use strict';

// don't run in frames

if (window.top !== window) {
//	return;
}
vAPI.sessionId = 242352345;
var pickerRoot = document.getElementById(vAPI.sessionId);
if (pickerRoot) {
//	return;
}
var localMessager = vAPI.messaging.channel('element-picker.js');
var svgOcean = null;
var svgIslands = null;
var svgRoot = null;
var dialog = null;
var taCandidate = null;
var xpath0, xpath1, xpath2, xpath3, xpath4;
var matches0, matches1, matches2, matches3, matches4;
var targetElements = [];
var lastNetFilterSession = window.location.host + window.location.pathname;

var innerTextAttrName = "innerStringMarker";
var useSketchyAttribute = false;
var useRank = true;
//    var builder_customAttributesMap = {};
var builder_m_pOrder_custAtsMap = {};
var theClickedElement;

var builder_checkbox_rank_isChecked = false;
var builder_numAncestors = 0;
var ancestorsAttributesTableIsShown = false;
var textAreaContainsCustomXpath = false;
//    var builder_is_being_used = false;
//var freakingOut = true;

/******************************************************************************/

function getUglyOutline(elem) {
    var bw = 5; //borderwidth
    var r = elem.getBoundingClientRect();
    var spolyL =
	    'M' + (r.left) + ' ' + (r.top) +
	    'h' + (bw) +
	    'v' + (r.height) +
	    'h-' + (3) +
	    'z';
    var spolyR =
	    'M' + (r.right) + ' ' + (r.top) +
	    'h' + (bw) +
	    'v' + (r.height) +
	    'h-' + (bw) +
	    'z';
    var spolyT =
	    'M' + (r.left) + ' ' + (r.top) +
	    'h' + (r.width) +
	    'v' + (bw) +
	    'h-' + (r.width) +
	    'z';
    var spolyB =
	    'M' + (r.left) + ' ' + (r.bottom) +
	    'h' + (r.width) +
	    'v' + (bw) +
	    'h-' + (r.width) +
	    'z';
    var parentBorders = [];

    parentBorders.push(spolyL);
    parentBorders.push(spolyR);
    parentBorders.push(spolyT);
    parentBorders.push(spolyB);

    return parentBorders.join('');
}
//    parent = getNthParent(elems[i], builder_numAncestors);


function getNthParent(elem, parentOrder) {

    var parent = elem;

    var count = 1;

    while (parent && count <= parentOrder) {
	parent = parent.parentElement;
	count++;
    }
    return parent;
}

function  getPoly(elem, pickerRoot, ow, oh) {
    if (elem === pickerRoot) {
	return '';
    }
    if (typeof elem.getBoundingClientRect !== 'function') {
	return '';
    }
    var rect = elem.getBoundingClientRect();
    // Ignore if it's not on the screen
    if (rect.left > ow || rect.top > oh ||
	    rect.left + rect.width < 0 || rect.top + rect.height < 0) {
	return '';
    }

    var poly = 'M' + rect.left + ' ' + rect.top +
	    'h' + rect.width +
	    'v' + rect.height +
	    'h-' + rect.width +
	    'z';

    return poly;
}

var highlightElements = function (elems, force) {
    targetElements = elems;
    var ow = pickerRoot.contentWindow.innerWidth;
    var oh = pickerRoot.contentWindow.innerHeight;
    var ocean = [
	'M0 0',
	'h', ow,
	'v', oh,
	'h-', ow,
	'z'
    ];

    var islands = [];
    for (var i = 0; i < elems.length; i++) {
	var elem = elems[i];
	var parent = getNthParent(elems[i], builder_numAncestors);

	var poly = getPoly(elem, pickerRoot, ow, oh);

	ocean.push(poly);
	islands.push(poly);

	if (builder_numAncestors > 0) {
	    var parentPoly = getPoly(parent, pickerRoot, ow, oh);
	    islands.push(parentPoly);
	}
    }

    svgOcean.setAttribute('d', ocean.join(''));
    svgIslands.setAttribute('d', islands.join('') || 'M0 0');
};
/******************************************************************************/

var removeElements = function (elems) {
    var i = elems.length, elem;
    while (i--) {
	elem = elems[i];
	if (elem.parentNode) {
	    elem.parentNode.removeChild(elem);
	}
    }
};
/******************************************************************************/

function contains5ConsecutiveNumbers(str) {
    return str.search("\\d\\d\\d\\d\\d") > -1;
}

function looksSketchy(at) {
    var val = at.value;
    var name = at.name;

    return contains5ConsecutiveNumbers(val) || val.includes('"') || name.indexOf(":") !== -1;	//	  //val.includes("'") ||   || val.includes("Navigator");
}

function notSketchy(at) {
    return !looksSketchy(at);
}

function getAttributesArray(elem) {

    var ar = [];

    if (elem === null || elem.attributes === null || elem.attributes === undefined)
	return ar;

    for (var i = 0; i < elem.attributes.length; i++) {
	ar.push(elem.attributes[i]);
    }
    return ar;

}

function removeSketchyAttributes(attributesAr) {

    var ar = [];

    for (var i = 0; i < attributesAr.length; i++) {
	var at = attributesAr[i];

	if (notSketchy(at))
	    ar.push(at);
    }
    return ar;
}

/** including inner text!  */
function getAttributesArrayWithInnerText(elem) {

    if (elem === null || elem === undefined)
	return [];

    var textAttribute = null;
    if (elem.firstChild !== null && elem.firstChild !== undefined && elem.firstChild.nodeName !== null && elem.firstChild.nodeName === "#text") {
	var innertext = elem.firstChild.textContent;
	if (!innertext.trim())
	    innertext = '';

	textAttribute = {name: innerTextAttrName, value: innertext};
    }

    var expandedAttributes = getAttributesArray(elem);

    if (textAttribute !== null)
	expandedAttributes.push(textAttribute);

    if (!useSketchyAttribute)
	expandedAttributes = removeSketchyAttributes(expandedAttributes);

    return expandedAttributes;
}

function getAttributesMap_full(attributes) {
    var a = {};
    for (var i = 0; i < attributes.length; i++) {
	var at = attributes[i];
	a[at.name] = at.value;
    }
    return a;
}

function getAttributesMap_core(attributes) {
    var a = {};
    for (var i = 0; i < attributes.length; i++) {
	var at = attributes[i];
	a[at.name] = '';
    }
    return a;
}

function map2containsAllOfmap1(m1_atName_atValue, m2_atName_atValue) {

    for (var key in m1_atName_atValue) {
	if (key && m1_atName_atValue.hasOwnProperty(key)) {

	    if (!m2_atName_atValue.hasOwnProperty(key)) {
		return false;
	    }

	    var value1 = m1_atName_atValue[key];
	    var value2 = m2_atName_atValue[key];

	    if (value1 !== value2)
		return false;
	}
    }
    return true;
}

function atrMapsAreEqual(m1_atName_atValue, m2_atName_atValue) {
    return map2containsAllOfmap1(m1_atName_atValue, m2_atName_atValue) && map2containsAllOfmap1(m1_atName_atValue, m2_atName_atValue);
}

function hasGoodPrevSibling(elem) {
    return elem.previousSibling !== null && elem.previousSibling !== undefined && elem.previousSibling.nodeName !== null;
}

function goodNextSibling(elem) {
    return elem.nextSibling !== null && elem.nextSibling !== undefined && elem.nextSibling.nodeName !== null;
}

function getSiblingRank_full(elem, attributes) {

    if (elem === null || elem === undefined)
	return -2;
    if (elem.nodeName.toLowerCase() === "html")
	return -1;


    var elem_m_atName_atValue = getAttributesMap_full(attributes);
    var pSibling = elem;

    var rank = 1;

    while (hasGoodPrevSibling(pSibling)) {

	pSibling = pSibling.previousSibling;

	if (pSibling.nodeName === "#text")
	    continue;

	var pSib_m_atName_atValue = getAttributesMap_full(getAttributesArrayWithInnerText(pSibling));

	if (elem.nodeName.toLowerCase() === pSibling.nodeName.toLowerCase() && map2containsAllOfmap1(elem_m_atName_atValue, pSib_m_atName_atValue))
	    rank++;
    }

    if (rank > 1)
	return rank;
    else if (rank === 1) {

	var nSibling = elem;

	while (nSibling.nextSibling !== null && nSibling.nextSibling !== undefined) {

	    nSibling = nSibling.nextSibling;
	    if (nSibling.nodeName === "#text")
		continue;

	    var nSib_m_atName_atValue = getAttributesMap_full(getAttributesArrayWithInnerText(nSibling));

	    if (elem.nodeName.toLowerCase() === nSibling.nodeName.toLowerCase() && map2containsAllOfmap1(elem_m_atName_atValue, nSib_m_atName_atValue)) {
		return rank;
	    }
	}
	return -1;
    }
}

function getSiblingRank_core(elem, attributesAr) {
    if (elem === null || elem === undefined)
	return -2;
    if (elem.nodeName.toLowerCase() === "html")
	return -1;

    var elem_m_atName_atValue = getAttributesMap_core(attributesAr);
    var pSibling = elem;

    var rank = 1;

    while (hasGoodPrevSibling(pSibling)) {

	pSibling = pSibling.previousSibling;

	if (pSibling.nodeName === "#text")
	    continue;

	var pSib_m_atName_atValue = getAttributesMap_core(getAttributesArrayWithInnerText(pSibling));

	if (elem.nodeName.toLowerCase() === pSibling.nodeName.toLowerCase() && map2containsAllOfmap1(elem_m_atName_atValue, pSib_m_atName_atValue))
	    rank++;
    }


    if (rank > 1)
	return rank;
    else if (rank === 1) {

	var nSibling = elem;

	while (nSibling.nextSibling !== null && nSibling.nextSibling !== undefined) {

	    nSibling = nSibling.nextSibling;
	    if (nSibling.nodeName === "#text")
		continue;

	    var nSib_m_atName_atValue = getAttributesMap_core(getAttributesArrayWithInnerText(nSibling));

	    if (elem.nodeName.toLowerCase() === nSibling.nodeName.toLowerCase() && map2containsAllOfmap1(elem_m_atName_atValue, nSib_m_atName_atValue)) {
		return rank;
	    }
	}
	return -1;
    }
}

function getSiblingRank_skeleton(elem) {
    if (elem === null || elem === undefined)
	return -2;
    if (elem.nodeName.toLowerCase() === "html")
	return -1;

    var pSibling = elem;

    var rank = 1;

    while (hasGoodPrevSibling(pSibling)) {

	pSibling = pSibling.previousSibling;

	if (pSibling.nodeName === "#text")
	    continue;

	if (elem.nodeName.toLowerCase() === pSibling.nodeName.toLowerCase()) {
	    rank++;
	}

    }

    if (rank > 1)
	return rank;
    else if (rank === 1) {

	var nSibling = elem;

	while (goodNextSibling(nSibling)) {

	    nSibling = nSibling.nextSibling;

	    if (nSibling.nodeName === "#text")
		continue;

	    if (elem.nodeName.toLowerCase() === nSibling.nodeName.toLowerCase()) {
		return rank;
	    }
	}
	return -1;	//no need to include rank in xpath cos it's the only match
    }
}

/*------------------------------------------------------------------xpath--conditions:---------------*
 /** @id='greatid' */
var getXpathCondition_full = function (attribute) {
    var result = '';
    if (attribute.name === innerTextAttrName) {
	result += "text()";
	if (attribute.value.trim())
	    result += '="' + attribute.value + '"';
    }
    else {
	result += "@" + attribute.name;
	if (attribute.value.trim())
	    result += '="' + attribute.value + '"';
    }
    return result;
};

/** @id  */
function getXpathCondition_core(attribute) {
    if (attribute.name === innerTextAttrName)
	return "text()";
    return "@" + attribute.name;
}
/*-------------------------------------------------------------------xpath--atoms:--------------*/
/** div[@id='asdgaew' and @name='mildred'] */
function getXpathAtom_full(tag, attributes) {
    var conditionsStr = '';
    for (var i = 0; i < attributes.length; i++) {
	if (i > 0)
	    conditionsStr += " and ";
	conditionsStr += getXpathCondition_full(attributes[i]);
    }
    if (conditionsStr)
	return tag + '[' + conditionsStr + "]";
    else
	return tag;
}
/** div[@id and @name] */
function getXpathAtom_core(tag, attributes) {
    var conditionsStr = '';
    for (var i = 0; i < attributes.length; i++) {
	if (i > 0)
	    conditionsStr += " and ";
	conditionsStr += getXpathCondition_core(attributes[i]);
    }
    if (conditionsStr)
	return tag + '[' + conditionsStr + "]";
    else
	return tag;
}
/** div */
function getXpathAtom_skeleton(tag, attributes) {
    return tag;
}
/*--------------------------------------------------------------------xpath--locals--------------*
 
 /** div[@id='asdgaew' and @name='mildred'][2] (rank only if needed)*/
function getXpathLocal_full(elem, attributesAr) {
    if (elem === null || elem === undefined)
	return -2;
    var tag = elem.nodeName.toLowerCase();
//	var attributes = getAttributesArrayWithInnerText(elem);
    var identicalSiblingRank = getSiblingRank_full(elem, attributesAr); //todo!
    if (identicalSiblingRank < 1 || !useRank)
	return getXpathAtom_full(tag, attributesAr);
    else
	return getXpathAtom_full(tag, attributesAr) + '[' + identicalSiblingRank + ']';
}

/** div[@id and @name][2] 	(rank only if needed)*/
function getXpathLocal_core(elem, attributesAr) {
    if (elem === null || elem === undefined)
	return -2;

    var tag = elem.nodeName.toLowerCase();
    var identicalSiblingRank = getSiblingRank_core(elem, attributesAr); //todo!

    if (identicalSiblingRank < 1 || !useRank)
	return getXpathAtom_core(tag, attributesAr);
    else
	return getXpathAtom_core(tag, attributesAr) + '[' + identicalSiblingRank + ']';
}



/** div[2]	(rank only if needed) */
function getXpathLocal_skeleton(elem) {
    if (elem === null || elem === undefined)
	return -2;

    var tag = elem.nodeName.toLowerCase();
    var attributes = getAttributesArrayWithInnerText(elem);

    var identicalSiblingRank = getSiblingRank_skeleton(elem);

    if (identicalSiblingRank === -1 || !useRank)
	return getXpathAtom_skeleton(tag, attributes);
    else
	return getXpathAtom_skeleton(tag, attributes) + '[' + identicalSiblingRank + ']';
}


/*--------------------------------------------------------------------xpaths--complete--------------*/

function countAncestors(elem) {
    var count = 0;

    var parent = elem;
    while (parent.parentNode !== null && parent.parentNode.nodeName !== "#document") {
	parent = parent.parentNode;
	count++;
    }
    return count;
}


function getXpathFull(elem) {

    var attributesAr = getAttributesArrayWithInnerText(elem);
    var result = getXpathLocal_full(elem, attributesAr);
    var parent = elem;
    while (parent.parentNode !== null && parent.parentNode.nodeName !== "#document") {
	parent = parent.parentNode;
	var attributesArParent = getAttributesArrayWithInnerText(parent);
	result = getXpathLocal_full(parent, attributesArParent) + "/" + result;
    }
    return result;
}
function getXpathCore(elem) {

    var attributesAr = getAttributesArrayWithInnerText(elem);
    var result = getXpathLocal_core(elem, attributesAr);
    var parent = elem;
    while (parent.parentNode !== null && parent.parentNode.nodeName !== "#document") {
	parent = parent.parentNode;

	var attributesArParent = getAttributesArrayWithInnerText(parent);
	result = getXpathLocal_core(parent, attributesArParent) + "/" + result;
    }
    return result;
}

/** if numParents is -1, then all parents are used */
function  getXpathSkeleton(elem, numParents) {

    if (!numParents)
	numParents = -1;

    var result = getXpathLocal_skeleton(elem);
    var parent = elem;

    var elemNumParents = countAncestors(elem);

    var countParents = 0;
    var parentsNotMaxedOut = true;
    while (parent.parentNode !== null && parent.parentNode.nodeName !== "#document" && (numParents === -1 || countParents < numParents)) {
	parent = parent.parentNode;

	result = getXpathLocal_skeleton(parent) + "/" + result;

	if (numParents > -1) {
	    if (countParents >= elemNumParents - 1) {
		parentsNotMaxedOut = false;
		break;
	    }
	    countParents++;
	}
    }

    if (numParents > -1 && parentsNotMaxedOut)
	result = "//" + result;

    return  result;
}
//TODOTODOTODO skeleton function should just call xpathFull w/ empty attributes list!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!

function getXpathUsing_m_pOrder_custAtsMap(elem, numParents, m_pOrder_custAtsMap) {

    var parent = elem;
    var currParentOrder = 0;

    var result = '';

    while (parent && parent.nodeName !== "#document" && currParentOrder <= numParents) {

	var custAtMap = m_pOrder_custAtsMap[currParentOrder];
	var custAtAr = getArrayFromAtsMap(custAtMap);

	if (currParentOrder === 0)
	    result = getXpathLocal_full(parent, custAtAr);
	else
	    result = getXpathLocal_full(parent, custAtAr) + '/' + result;

	currParentOrder++;
	parent = parent.parentElement;
    }
    var lastParentOrder = currParentOrder--;
    var parentsMaxedOut = lastParentOrder > countAncestors(elem);

    if (!parentsMaxedOut)
	result = "//" + result;
    return result;
}

function getXpathLocalreadyFull(elem) {
    var attributesAr = getAttributesArrayWithInnerText(elem);

    return "//" + getXpathLocal_full(elem, attributesAr);
}

/*--------------------------------------------------------------------end--xpath--stuff--------------*/

/*############################################### stuff to find short xpath ################################## */


function getAtNames(ats) {

    var names = [];
    for (var i = 0; i < ats.length; i++) {
	names.push(ats[i].name);
    }
    return names;
}

/**first containing all combos of just atnames, then all combos of attributes */
function getRelreadyXpaths(elem, targetAncestor) {

    var xpaths = [];

    if (targetAncestor === 0) {

	xpaths.push("//" + getXpathLocal_skeleton(elem));

	var ats = getAttributesArrayWithInnerText(elem);

	ats = sortAttributesByNameLength(ats);
	var atCombos_coreSorted = combinationsAllSizes(ats);

	for (var i = 0; i < atCombos_coreSorted.length; i++) {
	    var atsFromCombos = atCombos_coreSorted[i];

	    for (var k = 0; k < atsFromCombos.length; k++) {
		xpaths.push("//" + getXpathLocal_core(elem, atsFromCombos));
	    }
	}

	ats = sortAttributesByTotalLength_idFirstAlways(ats);
	var atCombos_fullSorted = combinationsAllSizes(ats);

	for (var i = 0; i < atCombos_fullSorted.length; i++) {
	    var atsFromCombos = atCombos_fullSorted[i];

	    for (var k = 0; k < atsFromCombos.length; k++) {
		xpaths.push("//" + getXpathLocal_full(elem, atsFromCombos));
	    }
	}
	return xpaths;
    }


    if (targetAncestor === 1) {

	if (!elem.parentElement)
	    return "";

	var ancXpaths = getRelreadyXpaths(elem.parentElement, 0);
	for (var i = 0; i < ancXpaths.length; i++) {
	    ancXpaths[i] += "/" + getXpathLocal_skeleton(elem);
	}
	return ancXpaths;
    }
    if (targetAncestor === 2) {

	if (!elem.parentElement || !elem.parentElement.parentElement)
	    return "";

	var ancXpaths = getRelreadyXpaths(elem.parentElement.parentElement, 0);
	for (var i = 0; i < ancXpaths.length; i++) {
	    ancXpaths[i] += "/" + getXpathLocal_skeleton(elem.parentElement) + "/" + getXpathLocal_skeleton(elem);
	}
	return ancXpaths;
    }
    if (targetAncestor === 3) {

	if (!elem.parentElement || !elem.parentElement.parentElement || !elem.parentElement.parentElement.parentElement)
	    return "";

	var ancXpaths = getRelreadyXpaths(elem.parentElement.parentElement.parentElement, 0);
	for (var i = 0; i < ancXpaths.length; i++) {
	    ancXpaths[i] += "/" + getXpathLocal_skeleton(elem.parentElement.parentElement) + "/" + getXpathLocal_skeleton(elem.parentElement) + "/" + getXpathLocal_skeleton(elem);
	}
	return ancXpaths;
    }
    if (targetAncestor === 4) {

	if (!elem.parentElement || !elem.parentElement.parentElement || !elem.parentElement.parentElement.parentElement || !elem.parentElement.parentElement.parentElement.parentElement)
	    return "";

	var ancXpaths = getRelreadyXpaths(elem.parentElement.parentElement.parentElement.parentElement, 0);
	for (var i = 0; i < ancXpaths.length; i++) {
	    ancXpaths[i] += "/" + getXpathLocal_skeleton(elem.parentElement.parentElement.parentElement) + "/" + getXpathLocal_skeleton(elem.parentElement.parentElement) + "/" + getXpathLocal_skeleton(elem.parentElement) + "/" + getXpathLocal_skeleton(elem);
	}
	return ancXpaths;
    }
    return "";
}


function getFirstXpathWithExactlyOneMatch(xpaths) {
    for (var i = 0; i < xpaths.length; i++) {

	var xpath = xpaths[i];

	var nodesSnapshot = document.evaluate(xpath, document, null, XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE, null);

	if (nodesSnapshot.snapshotLength === 1)
	    return xpath;
    }
    return '';
}

function getShortPath(elem) {
    var shortPath = '';
    for (var targetAncestor = 0; targetAncestor < 6; targetAncestor++) {	    //i just picked 6 for no reason.  
	var xpaths = getRelreadyXpaths(elem, targetAncestor);
	var xpath = getFirstXpathWithExactlyOneMatch(xpaths);
	if (xpath) {
	    shortPath = xpath;
	    break;
	}
    }
    return shortPath;
}

//    function getBestPath(elem) {
//	useRank = false;
//	var ret = getShortPath(elem);
//	useRank = true;
//	return ret;
//    }

function removeBadEntries(arr) {

    var retAr = [];

    for (var i = 0; i < arr.length; i++) {
	if (arr[i] !== null && arr[i] !== undefined)
	    retAr.push(arr[i]);
    }
    return retAr;
}


function combinationsAllSizes(arr) {

    arr = removeBadEntries(arr);

    var result = [];
    for (var i = 0; i <= arr.length; i++) {

	var combos = combinations(arr, i);
	result = result.concat(combos);
    }

    return result;
}

function combinations(arr, k) {
    var i, subI, ret = [], sub, next;
    if (k > 0) {
	for (i = 0; i < arr.length; i++) {
	    if (k === 1) {
		ret.push([arr[i]]);
	    } else {
		sub = combinations(arr.slice(i + 1, arr.length), k - 1);
		for (subI = 0; subI < sub.length; subI++) {
		    next = sub[subI];
		    next.unshift(arr[i]);
		    ret.push(next);
		}
	    }
	}
    }
    return ret;
}

function sortStringsByLength(ar) {

    ar.sort(function (a, b) {
	return a.length > b.length ? 1 : a.length < b.length ? -1 : 0;
    });
    return ar;
}

function sortAttributesByNameLength(ar) {

    ar.sort(function (a, b) {
	var aNameLen = a.name.length;
	var bNameLen = b.name.length;
	return aNameLen > bNameLen ? 1 : aNameLen > bNameLen ? -1 : 0;
    });
    return ar;
}


function sortAttributesByTotalLength_idFirstAlways(ar) {

    ar.sort(function (a, b) {
	var aTotLen = a.name.length + a.value.length;
	var bTotLen = b.name.length + b.value.length;
	return aTotLen > bTotLen ? 1 : aTotLen > bTotLen ? -1 : 0;
    });
    var idAttribute;
    for (var i = 0; i < ar.length; i++) {
	if (ar[i].name.toLowerCase() === "id") {
	    idAttribute = ar[i];
	    ar.splice(i, 1);
	    break;
	}
    }
    ar.splice(0, 0, idAttribute);
    return ar;
//var att = document.createAttribute("class");       // Create a "class" attribute  
}

/*############################################ end of short xpath stuff ########################################### */


function countXpathMatches(xpath) {

    try {
	var nodesSnapshot = document.evaluate(xpath, document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
	return nodesSnapshot.snapshotLength;
    }
    catch (err) {
	console.log('here3error');
	console.log(err);
	return "error";
    }
}


var xpathsFromElement = function (elem) {
    if (elem === null)
	return;

    xpath0 = getShortPath(elem);
    xpath1 = getXpathFull(elem);
    xpath2 = getXpathCore(elem);
    xpath3 = getXpathSkeleton(elem, -1);
    xpath4 = getXpathLocalreadyFull(elem);

    matches0 = countXpathMatches(xpath0);
    matches1 = countXpathMatches(xpath1);
    matches2 = countXpathMatches(xpath2);
    matches3 = countXpathMatches(xpath3);
    matches4 = countXpathMatches(xpath4);
};

function getElDisplayString(elem) {
    if (elem === null || elem === undefined)
	return -2;

    var tagName = elem.nodeName.toLowerCase();
    var atrs = getAttributesArrayWithInnerText(elem);

    var str = tagName + " tag with " + atrs.length + " attributes\n";
    for (var i = 0; i < atrs.length; i++) {
	str += atrs[i].name + " = " + atrs[i].value + "\n";
    }
    return str;
}

/******************************************************************************/

var elementsFromXPath = function (filter) {
    var out = [];
    filter = filter.trim();
    if (filter === '') {
	return out;
    }


    try {
	var iterator = document.evaluate(filter, document, null, XPathResult.UNORDERED_NODE_ITERATOR_TYPE, null);
	var thisNode = iterator.iterateNext();
	while (thisNode) {
	    out.push(thisNode);
	    thisNode = iterator.iterateNext();
	}
    }
    catch (e) {
	console.log('Error: Document tree modified during iteration ' + e);
    }
//	alert(out.length);
    return out;
}

/******************************************************************************/

var userFilterFromCandidate = function () {
    var v = taCandidate.value;
//	var elems = elementsFromFilter(v);
    var elems = elementsFromXPath(v); //stuart 8/18/2015
    if (elems.length === 0) {
	return false;
    }

    // Cosmetic filter?
    if (v.lastIndexOf('##', 0) === 0) {
	return window.location.hostname + v;
    }

    // If domain included in filter, no need for domain option
    if (v.lastIndexOf('||', 0) === 0) {
	return v;
    }

    // Assume net filter
    return v + '$domain=' + window.location.hostname;
};
/******************************************************************************/

var onCandidateChanged = function () {
//	var elems = elementsFromFilter(taCandidate.value);
//	var elems = elementsFromXPath(taCandidate.value);	//stuart 8/18/2015
//	alert("here4");
    var elems = elementsFromXPath(taCandidate.value); //stuart 8/18/2015

    var matchesSpan = dialog.querySelector('.textareamatches');
    var matchOrMatches = elems.length === 1 ? " match " : " matches ";
    matchesSpan.innerHTML = elems.length + matchOrMatches;

    dialog.querySelector('#create').disabled = elems.length === 0;
    highlightElements(elems);
};
/******************************************************************************/
//

function getArrayFromAtsMap(atsMap) {
    var atsAr = [];
    for (var name in atsMap) {
	if (atsMap.hasOwnProperty(name)) {
	    var value = atsMap[name];

	    var at = document.createAttribute(name);       // Create a "class" attribute  
	    at.value = value;

	    atsAr.push(at);
	}
    }
    return atsAr;
}

function toggleAttributeInMap(at, atsMap) {
    var addit = true;

    if (!atsMap)
	atsMap = {};

    if (atsMap.hasOwnProperty(at.name)) {
	var atValueInMap = atsMap[at.name];

	if (at.value === atValueInMap) {
	    addit = false;
	    delete atsMap[at.name];
	}
    }
    if (addit) {
	atsMap[at.name] = at.value;
    }
    return atsMap;
}

var initialbackground;

function showStuartAbout() {

//	var height1 = dialog.clientHeight;

    dialog.querySelector(".aboutMessage").style.display = "table";
    dialog.querySelector(".aboutMessage").id = "nothidden";

    dialog.querySelector("section").style.display = "none";
    dialog.querySelector("ul").style.display = "none";
    dialog.querySelector("table.builder").style.display = "none";

    initialbackground = dialog.style.background;

    dialog.style.background = "SteelBlue";


//	dialog.style.height = height1;


//	dialog.querySelector(".mainBottomTable").style.height="100%";
//	dialog.querySelector(".mainBottomTable").style.paddingBottom="40px";
}
function hideStuartAbout() {

//	dialog.style.height = "default";

    dialog.querySelector(".aboutMessage").style.display = "none";
    dialog.querySelector(".aboutMessage").id = "hidden";

    dialog.querySelector("section").style.display = "initial";
    dialog.querySelector("ul").style.display = "initial";
    dialog.querySelector("table.builder").style.display = "initial";

    dialog.style.background = initialbackground;

//	dialog.style.height = "initial";
//	dialog.querySelector(".mainBottomTable").style.height = "0";
//	dialog.querySelector(".mainBottomTable").style.paddingBottom="inherit";
//	dialog.style.height = "inherit";
}



function rainbow(numOfSteps, step) {
    // This function generates vibrant, "evenly spaced" colours (i.e. no clustering). This is ideal for creating easily distinguishable vibrant markers in Google Maps and other apps.
    // Adam Cole, 2011-Sept-14
    // HSV to RBG adapted from: http://mjijackson.com/2008/02/rgb-to-hsl-and-rgb-to-hsv-color-model-conversion-algorithms-in-javascript
    var r, g, b;
    var h = step / numOfSteps;
    var i = ~~(h * 6);
    var f = h * 6 - i;
    var q = 1 - f;
    switch (i % 6) {
	case 0:
	    r = 1;
	    g = f;
	    b = 0;
	    break;
	case 1:
	    r = q;
	    g = 1;
	    b = 0;
	    break;
	case 2:
	    r = 0;
	    g = 1;
	    b = f;
	    break;
	case 3:
	    r = 0;
	    g = q;
	    b = 1;
	    break;
	case 4:
	    r = f;
	    g = 0;
	    b = 1;
	    break;
	case 5:
	    r = 1;
	    g = 0;
	    b = q;
	    break;
    }
    var c = "#" + ("00" + (~~(r * 255)).toString(16)).slice(-2) + ("00" + (~~(g * 255)).toString(16)).slice(-2) + ("00" + (~~(b * 255)).toString(16)).slice(-2);
    return (c);
}


function LightenDarkenColor(col, amt) {
    var usePound = false;
    if (col[0] == "#") {
	col = col.slice(1);
	usePound = true;
    }

    var num = parseInt(col, 16);

    var r = (num >> 16) + amt;

    if (r > 255)
	r = 255;
    else if (r < 0)
	r = 0;

    var b = ((num >> 8) & 0x00FF) + amt;

    if (b > 255)
	b = 255;
    else if (b < 0)
	b = 0;

    var g = (num & 0x0000FF) + amt;

    if (g > 255)
	g = 255;
    else if (g < 0)
	g = 0;

    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16);
}

var randColorRange;
var randColorCenter;
var randColorMin;
var randColorMax;

var maxColorRainbow = 300;

function randColor() {
    var color = rainbow(maxColorRainbow, rand(randColorMin, randColorMax));
    return LightenDarkenColor(color, -20);
}


function getRandColor(brightness) {
    //6 levels of brightness from 0 to 5, 0 being the darkest
    var rgb = [Math.random() * 256, Math.random() * 256, Math.random() * 256];
    var mix = [brightness * 51, brightness * 51, brightness * 51]; //51 => 255/5
    var mixedrgb = [rgb[0] + mix[0], rgb[1] + mix[1], rgb[2] + mix[2]].map(function (x) {
	return Math.round(x / 2.0)
    })
    return "rgb(" + mixedrgb.join(",") + ")";
}

function rand(x, y) {

//    x = Math.floor(x);
//    y = Math.floor(y);
    var rand = getRandomInt(x, y);
    return rand;
}


// Returns a random integer between min (included) and max (excluded)
// Using Math.round() will give you a non-uniform distribution!
function getRandomInt(min, max) {
    return Math.floor(Math.floor(Math.random() * (max - min)) + min);
}



function changeToColorAndPlacement(elem, newTop, newLeft, newWidth, newPosition, newColor) {
//    var newPosition = "absolute";
//    var newColor = randColor();
//    var newLeft = rand(vpleft - 25, vpleft + 200);
//    var newTop = rand(vptop - 200, vptop + 100);

    elem.style.background = newColor;
    elem.style.position = newPosition;
    elem.style.left = newLeft;
    elem.style.top = newTop;
    elem.style.width = newWidth;
//    elem.style.
}

function beginFreakingOut(elem) {
    elem.style.opacity = "1";
    svgRoot.style.cursor = "default";

}

function endFreakingOut(elem) {
//    elem.style.opacity = "";

    elem.style = initialDialogStyle;
//    pickerRoot.contentDocument
//    pausedSVG.style = initialPausedSvgRootStyle;
//    
    svgRoot.style.cursor = "";
//    console.log(elem.style);
//    initialStyle = elem.style;

}

var randLeft, randTop;

function changeStuffNTimes(elem, currTop, currLeft, currWidth, n, reverseN, millis, initTop, initLeft, initWidth, position_i, background_i) {
//    freakingOut = true;
    var coef = 50;

    if (n === 0) {
	changeToColorAndPlacement(elem, "", "", "", position_i, background_i);

//	document.getElementById("myDivId").setAttribute("style", "opacity:0.5; -moz-opacity:0.5; filter:alpha(opacity=50)");

//	dialog.querySelector("body.paused").setAttribute("tempclass", "class");
	setTimeout(function () {
	    endFreakingOut(elem);
	}, millis * 3);

	return;
    }
    else if (n > reverseN) {
	setTimeout(function () {
	    var newColor = randColor();
	    var newWidth = rand(currWidth - currWidth / 3, currWidth + currWidth / 3);
	    var newLeft = Math.min(Math.max(2, rand(currLeft - 80 - randLeft, currLeft + 60)), initLeft + initWidth - newWidth);
	    var newTop = Math.max(2, rand(currTop - 80 - randTop, currTop + 60));
	    changeToColorAndPlacement(elem, newTop, newLeft, newWidth, "absolute", newColor);

	    changeStuffNTimes(elem, newTop, newLeft, newWidth, n - 1, reverseN, millis, initTop, initWidth, initLeft, position_i, background_i);

	}, millis);
    }
//    else if (n <= reverseN / 4) {
//	setTimeout(function () {
//	    var newColor = randColor();
//	    var newLeft = Math.max(2, rand(currLeft - (initLeft - currLeft), initLeft + (initLeft - currLeft)));
//	    var newTop = Math.max(2, rand(currTop - (initTop - currTop), initTop + (initTop - currTop)));
//	    changeToColorAndPlacement(elem, newTop, newLeft, "absolute", newColor);
//
//	    changeStuffNTimes(elem, newTop, newLeft, n - 1, reverseN, millis, initTop, initLeft, position_i, background_i);
//
//	}, millis);
//    }
    else if (n <= reverseN) {
	setTimeout(function () {
	    var newColor = randColor();
	    var newWidth = rand(Math.min(currWidth, initWidth) - currWidth * 3, Math.max(currWidth, initWidth) + currWidth * 3);
	    var newLeft = Math.max(2, rand(currLeft - coef - (initLeft - currLeft) / 3, currLeft + coef + (initLeft - currLeft) / 2));//Math.min(, initLeft + initWidth - newWidth);
	    var newTop = Math.max(2, rand(currTop - coef - (initTop - currTop) / 3, initTop + coef + (initTop - currTop) / 2));
	    changeToColorAndPlacement(elem, newTop, newLeft, newWidth, "absolute", newColor);
//	    changeToColorAndPlacement(elem, initTop, initLeft, "absolute", newColor);

	    changeStuffNTimes(elem, newTop, newLeft, newWidth, n - 1, reverseN, millis, initTop, initLeft, initWidth, position_i, background_i);

	}, millis);
    }
}
function sleep(milliseconds) {
    var start = new Date().getTime();
    for (var i = 0; i < 1e7; i++) {
	if ((new Date().getTime() - start) > milliseconds) {
	    break;
	}
    }
}
var initialDialogStyle;
var initialPausedSvgRootStyle;

function doFreakOut(elem) {

    console.log("style");
    console.log(elem.style);
    initialDialogStyle = elem.style;
//    initialPausedSvgRootStyle = pausedSVG.style
//    pausedSVG = pickerRoot.contentDocument.body.querySelector('.paused > svg');


    beginFreakingOut(elem);
    var background_i = elem.style.background;
    var position_i = elem.style.position;
    var left_i = elem.style.left;
    var top_i = elem.style.top;
    var bottom_i = elem.style.bottom;

    var viewportOffset = elem.getBoundingClientRect();
// these are relative to the viewport
    var vptop = viewportOffset.top;
    var vpleft = viewportOffset.left;
    var vpwidth = viewportOffset.width;

    var millisecondsToWait = 30;
    var nTimesToChange = 25;
    randLeft = rand(1, 20);
    randTop = rand(1, 20);

    randColorRange = rand(1, 10);
    randColorCenter = rand(1, maxColorRainbow - 1);
    randColorMin = Math.max(1, randColorCenter - (maxColorRainbow / randColorRange));
    randColorMax = Math.min(randColorCenter + (maxColorRainbow / randColorRange), maxColorRainbow);

    changeStuffNTimes(elem, vptop, vpleft, vpwidth, nTimesToChange, nTimesToChange / 2 - 3, millisecondsToWait, vptop, vpleft, vpwidth, position_i, background_i);
}

var onDialogClicked = function (ev) {
    if (ev.target === null) {
	/* do nothing */
    }

    var targetClass = ev.target.className;

    var atrPropString = ev.target.getAttribute('stuarttextactualvalue');

    var doUpdateBuilderXpath = false;


    if (ev.target.id === "rexpathicon") {

	if (dialog.querySelector(".aboutMessage").id === "hidden") {
	    showStuartAbout();
	}
	else {
	    hideStuartAbout();
	}
    }
    if (ev.target.id === "freakOut") {

//	freakingOut = true;
//	svgListening(false);

//	dialog.querySelector("body.paused").setAttribute("class", "tempclass");
	doFreakOut(dialog);
    }


    if (targetClass.indexOf("builderAdjuster") > -1) {	    //aka "contains"

	if (ev.target.id === 'checkbox_rank') {
	    builder_checkbox_rank_isChecked = !builder_checkbox_rank_isChecked;
	    doUpdateBuilderXpath = true;
	}

	//if atName, just use the name w/ blank value
	var at;
	if (targetClass.indexOf("atName") > -1) {
	    if (atrPropString === "text()")
		atrPropString = innerTextAttrName;
	    at = document.createAttribute(atrPropString);       // Create a "class" attribute 

	    at.value = '';

	    var tdname = ev.target;
	    var tdvalue = tdname.nextSibling;

	    if (tdname.id === "clicked" && tdvalue.id === "clicked") {
		tdvalue.id = "notclicked";
	    }
	    else if (tdname.id === "clicked" && tdvalue.id === "notclicked") {
		tdname.id = "notclicked";
	    }
	    else if (tdname.id === "notclicked" && tdvalue.id === "notclicked") {
		tdname.id = "clicked";
	    }
	    else if (tdname.id === "notclicked")
		tdname.id = "clicked";
	    else
		tdname.id = "notclicked";
	}
	else if (targetClass.indexOf("atValue") > -1) {
	    var atNameCell = ev.target.previousSibling;
	    var atNameStr = atNameCell.getAttribute('stuarttextactualvalue');
	    if (atNameStr.indexOf("text()") === 0)
		atNameStr = innerTextAttrName;
	    at = document.createAttribute(atNameStr);       // Create a "class" attribute  
	    at.value = atrPropString;

	    var tdvalue = ev.target;
	    var tdname = tdvalue.previousSibling;

	    if (tdname.id === "clicked" && tdvalue.id === "clicked") {
		tdname.id = "notclicked";
		tdvalue.id = "notclicked";
	    }
	    else if (tdname.id === "clicked" && tdvalue.id === "notclicked") {
		tdvalue.id = "clicked";
	    }
	    else if (tdname.id === "notclicked" && tdvalue.id === "notclicked") {
		tdname.id = "clicked";
		tdvalue.id = "clicked";
	    }

	}
	if (at && targetClass.indexOf("pat") === -1) {	//not a parent attribute
	    doUpdateBuilderXpath = true;
	    var builder_customAttributesMap = toggleAttributeInMap(at, builder_m_pOrder_custAtsMap[0]);
	    builder_m_pOrder_custAtsMap[0] = builder_customAttributesMap;

	}
	if (at && targetClass.indexOf("pat") !== -1) {	// a parent attribute!
	    doUpdateBuilderXpath = true;

	    //builder_m_pOrder_custAtsMap
	    var builder_ancCustomAttributesMap = builder_m_pOrder_custAtsMap[builder_numAncestors];
	    builder_ancCustomAttributesMap = toggleAttributeInMap(at, builder_ancCustomAttributesMap);
	    builder_m_pOrder_custAtsMap[builder_numAncestors] = builder_ancCustomAttributesMap;

	    //NOW when building the xpath, for each parent (by parentOrder), check if there are any attributes in that ancestor's attributesmap.
	    //if so, include them in the xpath


	}
	var elemNumParents = countAncestors(theClickedElement);

	var adjustCurrentAncestor = false;

	if (ev.target.id === 'ancestorsPlus') {
	    if (builder_numAncestors < elemNumParents) {
		builder_numAncestors++;
		doUpdateBuilderXpath = true;
		adjustCurrentAncestor = true;
	    }
	    if (!textAreaContainsCustomXpath) {
		doUpdateBuilderXpath = true;
		adjustCurrentAncestor = true;
	    }

	}
	if (ev.target.id === 'ancestorsMinus') {
	    if (builder_numAncestors > 0) {
		builder_numAncestors--;
		doUpdateBuilderXpath = true;
		adjustCurrentAncestor = true;
	    }
	    if (!textAreaContainsCustomXpath) {
		doUpdateBuilderXpath = true;
		adjustCurrentAncestor = true;
	    }
	}

	if (doUpdateBuilderXpath) {

	    useRank = builder_checkbox_rank_isChecked;
	    var xpath = getXpathUsing_m_pOrder_custAtsMap(theClickedElement, builder_numAncestors, builder_m_pOrder_custAtsMap);
	    useRank = true;

	    taCandidate.value = xpath;
	    taCandidate.select();

	    onCandidateChanged();
	    textAreaContainsCustomXpath = true;
	}

	if (adjustCurrentAncestor) {
//		populateAncAtTable(theClickedElement, builder_numAncestors);	//TODOTODO
	    displayAncAtTable(theClickedElement, builder_numAncestors);
	}

    }


    else if (ev.target.id === 'radio_xPath') {
	builder_radio_xPath = true;
	builder_radio_cssSelector = false;
    }
    else if (ev.target.id === 'radio_cssSelector') {
	builder_radio_xPath = false;
	builder_radio_cssSelector = true;
    }
//	else if (ev.target.id === 'checkbox_rank') {
//	    builder_checkbox_rank_isChecked = !builder_checkbox_rank_isChecked;
//	}


    else if (ev.target.id === 'keepNastyAttributes') {
	useSketchyAttribute = !useSketchyAttribute;
    }
    else {

	if (ev.target.parentNode.classList.contains('changeFilter')) {
//		builder_is_being_used = false;

	    taCandidate.value = ev.target.textContent; //candidateFromFilterChoice(filterChoiceFromEvent(ev));
	    taCandidate.select();

	    onCandidateChanged();
	    textAreaContainsCustomXpath = false;
	}

	ev.stopPropagation();
	ev.preventDefault();
    }
};
/******************************************************************************/

var removeAllChildren = function (parent) {
    while (parent.firstChild) {
	parent.removeChild(parent.firstChild);
    }
};
/******************************************************************************/

// TODO: for convenience I could provide a small set of net filters instead
// of just a single one. Truncating the right-most part of the path etc.


/** also highlights matches on screen -stuart */
var showDialog = function (elem) {
    pausePicker();
//	options = options || {};
    var populateXpathEntry = function (xpath, cssSelector, numMatches) {
	var root = dialog.querySelector(cssSelector);
	var ul = root.querySelector('ul');
	removeAllChildren(ul);
	var li;
	li = document.createElement('li');
	li.textContent = xpath;
	ul.appendChild(li);
	root.style.display = xpath.length !== 0 ? '' : 'none';
	var matchesSpan = root.querySelector('#matches');
	matchesSpan.innerHTML = "&nbsp " + numMatches + "";
    };

    populateXpathEntry(xpath0, '#xpath0', matches0);
    populateXpathEntry(xpath1, '#xpath1', matches1);
    populateXpathEntry(xpath2, '#xpath2', matches2);
    populateXpathEntry(xpath3, '#xpath3', matches3);
    populateXpathEntry(xpath4, '#xpath4', matches4);

    dialog.querySelector('ul').style.display = xpath0.length ? '' : 'none';
    dialog.querySelector('#create').disabled = true;
    taCandidate.value = xpath0;
    taCandidate.select();

    onCandidateChanged();
    textAreaContainsCustomXpath = false;

    var tbody = dialog.querySelector("#attributesTableBody");
    tbody.innerHTML = "";

    var populateAttributeEntry = function (name, value) {
	if (name === innerTextAttrName)
	    name = "text()";
	var html;
	if (value.trim() === '')
	    html = '<tr class="atRow"><td class="atName builderAdjuster" id="notclicked" stuarttextactualvalue="' + name + '">' + tableDisplayText(name) + '</td><td stuarttextactualvalue="' + value + '">' + tableDisplayText(value) + '</td></tr>    \n';
	else
	    html = '<tr class="atRow"><td class="atName builderAdjuster" id="notclicked" stuarttextactualvalue="' + name + '">' + tableDisplayText(name) + '</td><td  class="atValue builderAdjuster" id="notclicked"  stuarttextactualvalue="' + value + '">' + tableDisplayText(value) + '</td></tr>    \n';
	tbody.innerHTML += html;
    };

    var attributesAr = getAttributesArrayWithInnerText(elem);
    for (var i = 0; i < attributesAr.length; i++) {
	if (attributesAr[i])
	    populateAttributeEntry(attributesAr[i].name, attributesAr[i].value);
    }

//	populateAncAtTable(theClickedElement, builder_numAncestors);

    generateAncestorAttributeTables(theClickedElement);

    displayAncAtTable(theClickedElement, builder_numAncestors);

};


function generateAncestorAttributeTables(elem) {

    var td = dialog.querySelector("#parentAttributesTdId");

    var html = '';

    for (var pOrder = 1; pOrder <= countAncestors(elem); pOrder++) {
	var asdf
		= " <table class='selection attributes parentAttributes' id='parentAttributes" + pOrder + "'>\n"
		+ "	<caption >Ancestor Attributes asdfasdf asdfasdf</caption>\n"
		+ "	<tbody>\n"
		+ "	    <tr class='head'>\n"
		+ "		<td>name</td>\n"
		+ "		<td>value</td>\n"
		+ "	    </tr>	\n"
		+ "	</tbody>\n"
		+ "	<tbody class='clickable' id='attributesTableBody'>\n"
		+ "								    	\n"
		+ "	</tbody>\n"
		+ " </table>\n\n";

	html += asdf;
    }
    td.innerHTML = html;

    for (var pOrder = 1; pOrder <= countAncestors(elem); pOrder++) {
	populateAncAtTable(elem, pOrder);
    }
}

function displayAncAtTable(elem, pOrder) {//;	//todo make funciotn now!
    for (var pO = 1; pO <= countAncestors(elem); pO++) {
	var table = dialog.querySelector("table#parentAttributes" + pO);
	// Defensive: some pages may not define all ancestor tables; skip nulls
	// instead of throwing.
	if (table) {
	    table.style.display = "none";
	}
    }
    var table = dialog.querySelector("table#parentAttributes" + pOrder);
    if (table) {
	table.style.display = "inherit";
    }
}

String.prototype.insertAt = function (index, string) {
    return this.substr(0, index) + string + this.substr(index);
};
//so that you can use it on any string object:


function tableDisplayText(str) {


//    var myString = "abcd";
//    myString.insertAt(1, "XX");

//    if (str.length > 40)
//	return str.substring(0, 40) + "...";
//    else
//	return str;
//
//    return str.replace(/=/g, '=d​Wd​Wd​Wd​Wd​W ');
//
//
//    var myString = "abcd";
//    myString.insertAt(1, "XX");

    var len = str.length;
    for (var i = len - 1; i > 0; i--) {
	str = str.insertAt(i, "​");	//"​")
    }
    return str;
}

function populateAncAtTable(theClickedElement, pOrder) {
    var table = dialog.querySelector("table#parentAttributes" + pOrder);
    table.style.display = "none";

    var caption = table.querySelector("caption");

    var anc = getNthParent(theClickedElement, pOrder);

    var suffix;
    switch (pOrder) {
	case 1:
	    suffix = "st";
	    break;
	case 2:
	    suffix = "nd";
	    break;
	case 3:
	    suffix = "rd";
	    break;
	default:
	    suffix = "th";
    }
    caption.innerHTML = pOrder + suffix + " Ancestor (" + anc.nodeName.toLowerCase() + ") Attributes";

    var tbody = table.querySelector(".clickable");
    tbody.innerHTML = '';

    var populateAttributeEntry = function (name, value) {
	if (name === innerTextAttrName)
	    name = "text()";
	var html;
	if (value.trim() === '')
	    html = '<tr class="atRow"><td class="patName builderAdjuster" id="notclicked" stuarttextactualvalue="' + name + '">' + tableDisplayText(name) + '</td><td stuarttextactualvalue="' + value + '">' + tableDisplayText(value) + '</td></tr>    \n';
	else
	    html = '<tr class="atRow"><td class="patName builderAdjuster" id="notclicked" stuarttextactualvalue="' + name + '">' + tableDisplayText(name) + '</td><td  class="patValue builderAdjuster" id="notclicked" stuarttextactualvalue="' + value + '">' + tableDisplayText(value) + '</td></tr>    \n';
	tbody.innerHTML += html;
    };

    var attributesAr = getAttributesArrayWithInnerText(anc);

    for (var i = 0; i < attributesAr.length; i++) {
	if (attributesAr[i])
	    populateAttributeEntry(attributesAr[i].name, attributesAr[i].value);
    }
}




function displayAttributes(attributesAr) {
//	console.log("start.....");

    for (var i = 0; i < attributesAr.length; i++) {
//	    if (attributesAr[i])
//	    console.log(attributesAr[i].name + ", " + attributesAr[i].value);
    }
//	console.log("end.");
}

/******************************************************************************/

var elementFromPoint = function (x, y) {

    pickerRoot.style.pointerEvents = 'none';
    var elem = document.elementFromPoint(x, y);
    if (elem === document.body || elem === document.documentElement) {
	elem = null;
    }
    pickerRoot.style.pointerEvents = '';
    theClickedElement = elem;
    return elem;
};
/******************************************************************************/

var onSvgHovered = (function () {
//    if (!freakingOut) {
    var timer = null;
    var mx = 0, my = 0;
    var onTimer = function () {
	timer = null;
	var elem = elementFromPoint(mx, my);
	highlightElements(elem ? [elem] : []);
    };
    var onMove = function (ev) {
	mx = ev.clientX;
	my = ev.clientY;
	if (timer === null) {
	    timer = vAPI.setTimeout(onTimer, 40);
	}
    };
    return onMove;
//    }
})();
/******************************************************************************/

var onSvgClicked = function (ev) {
    // https://github.com/chrisaljoudi/uBlock/issues/810#issuecomment-74600694
    // Unpause picker if user click outside dialog
    hideStuartAbout();
    if (dialog.parentNode.classList.contains('paused')) {
	unpausePicker();
	return;
    }

    var elem = elementFromPoint(ev.clientX, ev.clientY);
    if (elem === null) {
	return;
    }

    xpathsFromElement(elem);
    showDialog(elem);
};
/******************************************************************************/

var svgListening = function (on) {
    var action = (on ? 'add' : 'remove') + 'EventListener';
    svgRoot[action]('mousemove', onSvgHovered);
};
/******************************************************************************/

var onKeyPressed = function (ev) {
    if (ev.which === 27) {
	ev.stopPropagation();
	ev.preventDefault();
	stopPicker();
    }
};
/******************************************************************************/

// https://github.com/chrisaljoudi/uBlock/issues/190
// May need to dynamically adjust the height of the overlay + new position
// of highlighted elements.

var onScrolled = function () {
    highlightElements(targetElements, true);
};
/******************************************************************************/

var pausePicker = function () {
    dialog.parentNode.classList.add('paused');
    svgListening(false);
};
/******************************************************************************/

var unpausePicker = function () {

    builder_m_pOrder_custAtsMap = {};

    dialog.parentNode.classList.remove('paused');
    svgListening(true);
};
/******************************************************************************/

// Let's have the element picker code flushed from memory when no longer
// in use: to ensure this, release all local references.

var stopPicker = function () {
    targetElements = [];
    if (pickerRoot === null) {
	return;
    }

    window.removeEventListener('scroll', onScrolled, true);
    pickerRoot.contentWindow.removeEventListener('keydown', onKeyPressed, true);
    taCandidate.removeEventListener('input', onCandidateChanged);
    dialog.removeEventListener('click', onDialogClicked);
    svgListening(false);
    svgRoot.removeEventListener('click', onSvgClicked);
    pickerRoot.parentNode.removeChild(pickerRoot);
    pickerRoot.onload = null;
    pickerRoot =
	    dialog =
	    svgRoot = svgOcean = svgIslands =
	    taCandidate = null;
    localMessager.close();
    window.focus();
};
/******************************************************************************/

var pausedSVG;

var startPicker = function (details) {

    // Defensive: if background sends a bare response (e.g. UNHANDLED, null)
    // we simply bail out instead of crashing the picker UI.
    if (!details) {
	return;
    }

    if (details.target === "frombutton") {
	try {
	    stopPicker();
	} catch (err) {
	}
    }

    pickerRoot.onload = stopPicker;
    var frameDoc = pickerRoot.contentDocument;
    var parsedDom = (new DOMParser()).parseFromString(
	    details.frameContent,
	    'text/html'
	    );
    frameDoc.replaceChild(
	    frameDoc.adoptNode(parsedDom.documentElement),
	    frameDoc.documentElement
	    );
    frameDoc.body.setAttribute('lang', navigator.language);
    dialog = frameDoc.body.querySelector('aside');
    dialog.addEventListener('click', onDialogClicked);
    taCandidate = dialog.querySelector('textarea');
    taCandidate.addEventListener('input', onCandidateChanged);
    svgRoot = frameDoc.body.querySelector('svg');
//    pausedSVG = pickerRoot.contentDocument.body.querySelector('.paused > svg');
    svgOcean = svgRoot.firstChild;
    svgIslands = svgRoot.lastChild;

    svgRoot.addEventListener('click', onSvgClicked);
    svgListening(true);
    window.addEventListener('scroll', onScrolled, true);
    pickerRoot.contentWindow.addEventListener('keydown', onKeyPressed, true);
    pickerRoot.contentWindow.focus();
    // Restore net filter union data if it originate from the same URL.
    var eprom = details.eprom || {};
    if (eprom.lastNetFilterSession === lastNetFilterSession) {
	lastNetFilterHostname = eprom.lastNetFilterHostname || '';
	lastNetFilterUnion = eprom.lastNetFilterUnion || '';
    }

    // Auto-select a specific target, if any, and if possible

    highlightElements([], true);

    var elem;

    // Try using mouse position
    if (details.clientX !== -1) {
	elem = elementFromPoint(details.clientX, details.clientY);
	if (elem !== null) {
	    xpathsFromElement(elem);
	    showDialog(elem);
	    return;
	}
    }
};
/******************************************************************************/

pickerRoot = document.createElement('iframe');
pickerRoot.id = vAPI.sessionId;

pickerRoot.style.cssText = [
    'display: block',
    'visibility: visible',
    'opacity: 1',
    'position: fixed',
    'top: 0',
    'left: 0',
    'width: 100%',
    'height: 100%',
    'background: transparent',
    'margin: 0',
    'padding: 0',
    'border: 0',
    'border-radius: 0',
    'box-shadow: none',
    'outline: 0',
    'z-index: 2147483647',
    ''
].join('!important; ');
pickerRoot.onload = function () {
    localMessager.send({what: 'elementPickerArguments'}, startPicker);
}
;
document.documentElement.appendChild(pickerRoot);
//})();
