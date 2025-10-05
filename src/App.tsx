import CumulativeContent from "./components/CumulativeContent";
import K2Content from "./components/K2Content";
import ToiContent from "./components/ToiContent";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";

function App() {
  return (
    <div className="flex items-center justify-center p-10 h-screen w-screen">
      <div className="flex w-full h-full max-w-md flex-col gap-6">
        <Tabs defaultValue="cumulative">
          <TabsList>
            <TabsTrigger value="cumulative">Cumulative Task</TabsTrigger>
            <TabsTrigger value="k2">K2 Task</TabsTrigger>
            <TabsTrigger value="toi">TOI Task</TabsTrigger>
          </TabsList>

          <CumulativeContent />
          <K2Content />
          <ToiContent />
        </Tabs>
      </div>
    </div>
  );
}

export default App;
