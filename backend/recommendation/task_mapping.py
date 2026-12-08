"""Benchmark families, output defaults and formats for administrative workflows."""
from backend.data.common import QUALITY

IQ, IF, MMLU, LCR, ACC, NH, GDP, HUMAN, LIVE, SCI, MATH, GPQA = QUALITY
TASKS = {
    "data_analysis": ('Analyze data', ["excel", "prompt"], [IQ, MMLU, MATH, GDP], 1000,
                      "un tableau des indicateurs, leurs unités et trois constats"),
    "formula": ('Create spreadsheet formulas', ["excel", "prompt"], [IF, MATH, HUMAN, LIVE, SCI], 300,
                "la formule, les paramètres et un exemple vérifiable"),
    "summary": ('Summarize a document', ["pdf", "prompt"], [IQ, IF, LCR], 300,
                "un résumé exécutif, les décisions et les points à vérifier"),
    "letter": ('Write an administrative letter', ["word", "prompt"], [IF, IQ, GDP], 300,
               "une lettre avec objet, formule d’appel, corps et signature à compléter"),
    "draft": ('Draft a memo', ["word", "prompt"], [IF, IQ, GDP], 1000,
              "une note structurée avec objet, contexte, recommandations et prochaines étapes"),
    "extraction": ('Extract information', ["pdf", "excel", "word", "prompt"], [IF, ACC, NH], 300,
                   "un tableau champ, valeur, référence et statut de vérification"),
    "question": ('Answer a question', ["excel", "pdf", "word", "prompt"], [MMLU, IQ, ACC], 300,
                 "une réponse directe suivie des sources fournies et des éléments à vérifier"),
}
ORGANIZATIONS = {
    "municipality": "Municipalité", "ministry": "Ministère", "agency": "Agence publique",
    "university": "Université publique", "hospital": "Administration hospitalière",
    "employee": "Agent public",
}


def catalog():
    return [{"id": key, "label": task[0], "inputs": task[1], "benchmarks": task[2]}
            for key, task in TASKS.items()]
