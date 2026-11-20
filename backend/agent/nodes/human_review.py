from langgraph.graph import END
from langgraph.types import Command, interrupt
from typing_extensions import Literal

from common_types.AgentState import AgentState, DraftResponse, EmailClassification
from langsmith import traceable
from typing import cast

@traceable
def human_review(state: AgentState) -> Command[Literal['send_reply', END]]:
    """ Pause for human review with interrupt (and route based on desicion """
    classification = cast(EmailClassification, state.get('classification', {}))

    human_decision = interrupt({
        "question": "Do you want to proceed with this action?",
        "details": {
            "email_id": state.get('sender_email',''),
            "name": state.get('customer_name', ''),
            "cx_message": state.get('message',''),
            "draft_response": state.get('draft_response',''),
            "urgency": classification.get('urgency'),
            "intent": classification.get('intent'),
            "action": "Please review and approve/edit this response"
        }
    })

    if human_decision.get("approved"):
        edited_response = human_decision.get("edited_response")
        current_draft = state.get("draft_response") or {
            "subject": "",
            "body": "",
        }

        if isinstance(edited_response, dict):
            draft: DraftResponse = {
                "subject": str(edited_response.get("subject", current_draft["subject"])).strip(),
                "body": str(edited_response.get("body", current_draft["body"])).strip(),
            }
        elif isinstance(edited_response, str):
            # Backward-compatible with clients that still submit only edited body text.
            draft = {
                "subject": current_draft["subject"],
                "body": edited_response.strip(),
            }
        else:
            draft = current_draft

        return Command(
            update={"draft_response": draft},
            goto="send_reply"
        )
    else:
        # rejection means it will be handled manually
        return Command(update={}, goto=END)
    
