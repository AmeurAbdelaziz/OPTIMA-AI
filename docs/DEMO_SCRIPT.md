# Demo script

**Target length: 4 minutes 30 seconds.** Start the local app and confirm the API status is connected. Use the selection-based recommendation flow; no prompt text or document upload is needed.

| Time | On screen | Narration |
| --- | --- | --- |
| 0:00?0:30 | Overview and main navigation | Public administrations need to choose AI models under consistent quality, performance, and environmental constraints. OPTIMA AI supports that comparison using the supplied dataset.
| 0:30?1:00 | Find an AI: choose Excel, Analyze data, Municipality, Standard, Automatic response length | The user selects a task and context from options. No administrative document is uploaded, and the app does not call a paid AI API.
| 1:00?1:40 | Compare AI models and review the recommendation | The recommendation applies minimum quality and performance constraints to observations from the same dataset snapshot and output length. It shows when no model satisfies the selected constraints.
| 1:40?2:15 | Alternatives and recommendation details | Available benchmark results act as relative proxies. Missing benchmark values remain missing; they are not treated as zero.
| 2:15?2:50 | Environmental impact | The impact view compares modeled estimates under equivalent task, snapshot, output length, request volume, and constraints. These are dataset estimates, not live measurements.
| 2:50?3:25 | Machine Learning Lab | Offline regressors are trained using date-based train, validation, and test splits. Explain the test results and limitations shown in the app; do not present predictions as measured values.
| 3:25?3:55 | OPTIMA Academy | Learning resources support skill development after model selection. Suggested future collaborations are proposals, not established partnerships.
| 3:55?4:30 | Data Lab and Methodology | Close by showing data coverage, evidence sources, and limitations. The prototype has not been validated on a representative set of Tunisian administrative tasks or on unseen models.

## Before the demo

1. Complete the setup and local artifact preparation in the [README](../README.md).
2. Start the app with `run.ps1` and confirm `http://127.0.0.1:8000/api/health` reports `ok`.
3. Use only the public sample scenario; do not enter sensitive administrative information.
4. Confirm the displayed snapshot and recommendation before stating any numbers. Results depend on the selected options and available dataset observations.
