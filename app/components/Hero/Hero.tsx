export const customerSection = () => {
    return (
        <div className="flex flex-col justify-around w-full m-2.5">
            <div className="w-fit text-muted-foreground uppercase">Help center</div>
            <div className="text-4xl">How can we help?</div>
            <p className="">Ask a question, report a problem, or check the status of an existing request.</p>
        </div>
    )
}

export const workspaceSection = () => {
    return (
        <div className="flex w-full flex-col gap-2 px-1 pb-8 pt-9 md:px-0 md:pb-10 md:pt-12">
            <div className="text-sm font-bold uppercase tracking-[0.14em] text-muted-foreground">Support workspace</div>
            <div className="text-4xl font-bold tracking-[-0.04em] text-foreground md:text-5xl">Inbox</div>
            <p className="text-base text-muted-foreground md:text-lg">Review AI triage, approve drafts, and handle escalations.</p>
        </div>
    )
}
