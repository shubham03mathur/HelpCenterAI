import type { tabElement } from "@/app/types/commonTypes";
import { Tabs } from "@heroui/react";

interface Itabs {
  tabs: tabElement[];
}

const TabsWrapper: React.FC<Itabs> = ({ tabs }) => {
  return (
    <Tabs className="w-full">
      <Tabs.ListContainer className="w-full! rounded-none! bg-transparent! border-b border-border p-8">
        <Tabs.List className="mx-auto flex! w-full max-w-370 justify-start! gap-8! rounded-none! bg-transparent! p-0! px-6 md:px-10">
          {tabs?.map((tab) => {
            return (
              <Tabs.Tab className="w-auto! flex-none! rounded-none! bg-transparent! px-0 py-4 text-base text-muted-foreground data-[selected=true]:bg-transparent! data-[selected=true]:text-blue-500 md:text-lg" id={tab.id} key={tab.id}>
                {tab.name}
                <Tabs.Indicator className="top-auto! bottom-0! h-0.5! rounded-none! bg-blue-500!" />
              </Tabs.Tab>
            );
          })}
        </Tabs.List>
      </Tabs.ListContainer>
      {
        tabs?.map(tab => {
          const Component = tab.component;
          return (
            <Tabs.Panel className="mx-auto w-full max-w-370 px-6 md:px-10" id={tab.id} key={tab.id}>
              {tab?.heroElement && tab?.heroElement()}
              <Component />
            </Tabs.Panel>
          )
        })
      }
    </Tabs>
  );
};

export default TabsWrapper;
