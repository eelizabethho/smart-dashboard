#!/usr/bin/env python3
"""Builds "Health to Dashboard", the iPhone shortcut that posts Apple Health data to the Google script shown on the Health page.

  python3 shortcut/build.py /tmp/h.shortcut
  shortcuts sign --mode anyone --input /tmp/h.shortcut --output "shortcut/Health to Dashboard.shortcut"

Each type is sent as soon as it is read, because "Find Health Samples" stops the whole shortcut when a type has no data.
"""
import plistlib, sys, uuid

DAYS = 15
TYPES = [  # name for the page, label in the Shortcuts picker, unit, group by day
    ("steps", "Steps", "count", True),
    ("energy", "Active Energy", "kcal", True),
    ("exercise", "Exercise Minutes", "min", True),
    ("resting", "Resting Heart Rate", "count/min", False),
    ("sleep", "Sleep", None, False),
    ("stand", "Stand Hours", None, False)]  # last: its label is the least certain
actions = []
O = "\ufffc"  # marks where a value goes in a text


def add(action, **params):
    params["UUID"] = str(uuid.uuid4()).upper()
    actions.append({"WFWorkflowActionIdentifier": "is.workflow.actions." + action, "WFWorkflowActionParameters": params})
    return params["UUID"]


def out(u, name):
    return {"Type": "ActionOutput", "OutputUUID": u, "OutputName": name}


def attach(value):
    return {"Value": value, "WFSerializationType": "WFTextTokenAttachment"}


def text(s, *values):
    spots = [i for i, c in enumerate(s) if c == O]
    return {"Value": {"string": s, "attachmentsByRange": {"{%d, 1}" % i: v for i, v in zip(spots, values, strict=True)}},
            "WFSerializationType": "WFTextTokenString"}


def item(prop, date=None):
    a = [{"Type": "WFPropertyVariableAggrandizement", "PropertyName": prop}]
    if date:
        a.append({"Type": "WFDateFormatVariableAggrandizement", "WFDateFormatStyle": "Custom", "WFDateFormat": date})
    return {"Type": "Variable", "VariableName": "Repeat Item", "Aggrandizements": a}


url = add("url", WFURLActionURL="")  # not a Text action: Shortcuts crashes when it previews a URL in one
for name, label, unit, by_day in TYPES:
    extra = {"WFHKSampleFilteringUnit": unit} if unit else {}
    if by_day:
        extra |= {"WFHKSampleFilteringGroupBy": "Day", "WFHKSampleFilteringFillMissing": False}
    found = add("filter.health.quantity", CustomOutputName=label, WFContentItemFilter={
        "WFSerializationType": "WFContentPredicateTableTemplate",
        "Value": {"WFActionParameterFilterPrefix": 1, "WFContentPredicateBoundedDate": True, "WFActionParameterFilterTemplates": [
            {"Property": "Type", "Operator": 4, "Removable": False, "Bounded": True,
             "Values": {"Enumeration": {"Value": label, "WFSerializationType": "WFStringSubstitutableState"}}},
            {"Property": "Start Date", "Operator": 1001, "Removable": True, "Bounded": True,
             "Values": {"Unit": 16, "Number": str(DAYS)}}]}}, **extra)
    group = str(uuid.uuid4()).upper()
    add("repeat.each", WFInput=attach(out(found, label)), GroupingIdentifier=group, WFControlFlowMode=0)
    if name == "sleep":
        line = text(f"{O}-{O}={O}", item("Start Date", "yyMMddHHmm"), item("End Date", "yyMMddHHmm"), item("Value"))
    else:
        line = text(f"{O}={O}", item("Start Date", "yyyy-MM-dd HH" if name == "stand" else "yyyy-MM-dd"), item("Value"))
    add("gettext", WFTextActionText=line)
    end = add("repeat.each", GroupingIdentifier=group, WFControlFlowMode=2)
    joined = add("text.combine", text=attach(out(end, "Repeat Results")), WFTextSeparator="Custom", WFTextCustomSeparator=";")
    add("downloadurl", WFURL=text(O, out(url, "URL")), WFHTTPMethod="POST", WFHTTPBodyType="JSON", ShowHeaders=False,
        WFJSONValues={"WFSerializationType": "WFDictionaryFieldValue", "Value": {"WFDictionaryFieldValueItems": [
            {"WFItemType": 0, "WFKey": text("name"), "WFValue": text(name)},
            {"WFItemType": 0, "WFKey": text("data"), "WFValue": text(O, out(joined, "Combined Text"))}]}})

with open(sys.argv[1], "wb") as f:
    plistlib.dump({
        "WFWorkflowMinimumClientVersion": 900, "WFWorkflowMinimumClientVersionString": "900", "WFWorkflowClientVersion": "5206.0.6.502",
        "WFWorkflowIcon": {"WFWorkflowIconStartColor": 463140863, "WFWorkflowIconGlyphNumber": 59511},
        "WFWorkflowImportQuestions": [{"Category": "Parameter", "ActionIndex": 0, "ParameterKey": "WFURLActionURL",
                                       "Text": "Paste your Web app URL from Google", "DefaultValue": ""}],
        "WFWorkflowInputContentItemClasses": [], "WFWorkflowOutputContentItemClasses": [], "WFWorkflowTypes": [],
        "WFWorkflowActions": actions}, f, fmt=plistlib.FMT_BINARY)
