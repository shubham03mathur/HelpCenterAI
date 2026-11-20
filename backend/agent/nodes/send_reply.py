from common_types.AgentState import AgentState

from langsmith import traceable

@traceable
def send_reply(state: AgentState) -> dict:
    """Send the email response"""
    # Integrate with email service
    draft = state["draft_response"]
    if not draft:
        return {}

    print(f"Sending reply with subject {draft['subject']!r}: {draft['body'][:100]}...")
    return {}
