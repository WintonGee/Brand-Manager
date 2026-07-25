import "./DoDont.css";

interface DoDontProps {
  doItems: string[];
  dontItems: string[];
}

export function DoDont({ doItems, dontItems }: DoDontProps) {
  return (
    <div className="dodont">
      <div className="do">
        <h4>Do</h4>
        <ul>
          {doItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="dont">
        <h4>Don't</h4>
        <ul>
          {dontItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
