import { Link } from 'react-router-dom';
import { Pin } from './Icons';
import { useStore } from '../store/useStore';

type ToolCardProps = {
  tool: {
    slug: string;
    name: string;
    description: string;
    cta?: string;
    href?: string;
    mock_result?: string;
  };
};

export function ToolCard({ tool }: ToolCardProps) {
  const pinnedTools = useStore((s) => s.pinnedTools);
  const toggleToolPin = useStore((s) => s.toggleToolPin);
  const pinned = pinnedTools.includes(tool.slug);

  return (
    <div className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-lg font-semibold text-fg-strong">{tool.name}</div>
          <p className="mt-2 text-sm leading-6 text-fg-muted">{tool.description}</p>
        </div>
        <button onClick={() => toggleToolPin(tool.slug)} className={`rounded-full p-2 ${pinned ? 'text-primary' : 'text-fg-muted'}`} title="Закрепить инструмент">
          <Pin className="h-4 w-4" />
        </button>
      </div>
      {tool.mock_result ? <div className="mt-3 rounded-2xl border border-dashed border-line bg-card p-3 text-sm text-fg-muted">{tool.mock_result}</div> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {tool.href ? <Link to={tool.href} className="btn-primary">{tool.cta || 'Открыть'}</Link> : null}
      </div>
    </div>
  );
}

