# Clario
## Problem Statement

Managing everyday responsibilities requires significant manual effort, as important information is scattered across emails, calendars, receipts and documents. LifeAdmin AI addresses the following real-world problems:

| Problem | Real-world example |
|---|---|
| **Scattered Information** | Bills, appointments and deadlines are distributed across multiple applications. |
| **Missed Deadlines** | Forgetting to pay an electricity bill or renew an insurance policy. |
| **Manual Task Creation** | Reading an email and manually creating a task for a document submission. |
| **Forgotten Commitments** | Promising to send a document by Friday but forgetting about it. |
| **Poor Prioritization** | Struggling to decide which of several pending responsibilities needs immediate attention. |
| **Repetitive Administrative Work** | Manually sending follow-up emails, scheduling appointments and setting reminders. |
| **Outdated Information** | Missing an email about a rescheduled interview and following the original schedule. |
| **Manual Completion Tracking** | Having to manually mark a bill as paid despite receiving a payment confirmation. |
| **Cognitive Overload** | Constantly remembering bills, renewals, appointments and personal commitments. |

## Proposed Solution

Clario is a proactive, AI-powered personal administration platform that automatically discovers, understands, prioritizes, tracks and assists in completing responsibilities from authorized digital sources.

Unlike traditional task managers, it manages the entire obligation lifecycle with minimal manual intervention:

**Discover → Understand → Remember → Plan → Act → Verify → Update**

The goal is to reduce cognitive load, prevent missed obligations and automate repetitive administrative work while maintaining user control.

## Functional Requirements

- **User Authentication:** Secure user registration, login and account management.
- **Data Source Integration:** Connect Gmail, Google Calendar, Google Drive and uploaded documents.
- **Automatic Data Ingestion:** Retrieve and synchronize information from authorized sources.
- **Obligation Discovery:** Automatically identify actionable responsibilities from incoming information.
- **Information Extraction:** Extract deadlines, amounts, entities and required actions.
- **Duplicate Detection:** Prevent duplicate obligations across multiple sources.
- **Contextual Memory:** Maintain historical obligations and relevant user context.
- **Intelligent Prioritization:** Prioritize responsibilities based on urgency and importance.
- **Proactive Reminders:** Notify users about upcoming and overdue obligations.
- **Action Planning:** Generate step-by-step plans for completing responsibilities.
- **Authorized Execution:** Execute supported actions through external tools with appropriate user approval.
- **Completion Verification:** Verify task completion using reliable supporting evidence.
- **Continuous Monitoring:** Detect changes and update existing obligations automatically.
- **Obligation Management:** Provide a centralized dashboard to view, manage and track responsibilities.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Google OAuth 2.0, Secure Sessions |
| API | REST APIs |
| Generative AI | Gemini / OpenAI SDK, LangChain.js |
| Agentic AI | LangGraph.js, Function Calling, MCP |
| RAG & Memory | Embeddings, MongoDB Atlas Vector Search, Hybrid Search |
| Multimodal AI | Vision-capable LLMs |
| Background Processing | Redis, BullMQ |
| External Integrations | Gmail API, Google Calendar API, Google Drive API |
| AI Evaluation & Observability | Langfuse |
| DevOps & CI/CD | Docker, Docker Compose, GitHub Actions |
| Version Control | Git, GitHub |
