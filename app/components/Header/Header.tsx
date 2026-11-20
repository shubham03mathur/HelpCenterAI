const Header = () => {
  return (
    <nav className="flex w-full items-center justify-between bg-background px-6 py-5 text-foreground md:px-10">
      <div className="text-xl font-extrabold tracking-[-0.04em]">
        resolve<span className="text-blue-500">AI</span>
      </div>
      <div className="flex items-center gap-4 text-sm font-medium text-muted-foreground md:text-base">
        <span className="hidden sm:inline">Support workspace</span>
        <div className="flex size-10 items-center justify-center rounded-full bg-surface font-semibold text-blue-500">SM</div>
      </div>
    </nav>
  );
}

export default Header;
