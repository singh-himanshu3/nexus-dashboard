import WeatherWidget from "../widgets/WeatherWidget";
import GithubWidget from "../widgets/GithubWidget";
import TasksWidget from "../widgets/TasksWidget";
import CryptoWidget from "../widgets/CryptoWidget";
import NewsWidget from "../widgets/NewsWidget";

const WIDGET_MAP = {
  weather: WeatherWidget,
  github: GithubWidget,
  tasks: TasksWidget,
  crypto: CryptoWidget,
  news: NewsWidget,
};

export default function WidgetRenderer({ widget }) {
  const Component = WIDGET_MAP[widget.type];

  if (!Component) {
    return <div className="text-red-500">Unknown widget type: {widget.type}</div>;
  }

  // We can pass data to the component here, e.g., widgetId={widget.instanceId}
  return <Component widget={widget} />;
}
