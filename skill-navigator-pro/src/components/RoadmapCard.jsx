import { TopicCheckbox } from './TopicCheckbox';
import { BookOpen, Lightbulb, Rocket, FolderOpen, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const levelConfig = {
  Beginner: {
    icon: BookOpen,
    color: 'text-emerald-600',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
  Intermediate: {
    icon: Lightbulb,
    color: 'text-blue-600',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
  },
  Advanced: {
    icon: Rocket,
    color: 'text-violet-600',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
  },
};

export function RoadmapCard({ level, completedTopics, onToggleTopic, onTopicClick, onProjectClick }) {
  const config = levelConfig[level.level];
  const Icon = config.icon;
  const completedCount = level.topics.filter(t => completedTopics.has(typeof t === 'string' ? t : t.topic_name)).length;

  return (
    <div className={cn('rounded-lg border bg-card overflow-hidden', config.border)}>
      {/* Header */}
      <div className={cn('p-4 border-b', config.bg, config.border)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon className={cn('h-5 w-5', config.color)} />
            <div>
              <h3 className="font-semibold text-foreground">{level.level}</h3>
              <p className="text-xs text-muted-foreground">
                {completedCount}/{level.topics.length} completed
              </p>
            </div>
          </div>
          <span className={cn('text-sm font-medium', config.color)}>
            {Math.round((completedCount / level.topics.length) * 100)}%
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {/* Topics */}
        <div>
          <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
            Topics
          </h4>
          <div className="space-y-1">
            {level.topics.map((topicObj) => {
              const topicName = typeof topicObj === 'string' ? topicObj : topicObj.topic_name;
              const isChecked = completedTopics.has(topicName);

              return (
                <div
                  key={topicName}
                  className="w-full text-left flex items-start gap-3 p-2.5 rounded-md hover:bg-secondary transition-colors group relative"
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTopic(topicName);
                    }}
                    className={cn(
                      "mt-0.5 flex-shrink-0 flex items-center justify-center h-4 w-4 rounded border transition-colors hover:border-primary focus:outline-none focus:ring-2 focus:ring-ring",
                      isChecked
                        ? "bg-primary border-primary text-primary-foreground"
                        : "border-muted-foreground/40"
                    )}
                  >
                    {isChecked && <Check className="h-3 w-3" />}
                  </button>

                  <div
                    onClick={() => onTopicClick(topicName)}
                    className="flex-1 cursor-pointer min-w-0"
                  >
                    <span className={cn(
                      "text-sm transition-colors block truncate",
                      isChecked ? "text-muted-foreground line-through" : "text-foreground group-hover:text-primary"
                    )}>
                      {topicName}
                    </span>
                  </div>

                  <button
                    onClick={() => onTopicClick(topicName)}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-50 hover:opacity-100 transition-opacity"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Projects */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <FolderOpen className="h-3.5 w-3.5 text-muted-foreground" />
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Projects
            </h4>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {level.projects.map((project) => (
              <button
                key={project}
                onClick={() => onProjectClick(project, level.level)}
                className="px-2 py-1 bg-secondary text-secondary-foreground text-xs rounded hover:bg-secondary/80 transition-colors cursor-pointer border border-transparent hover:border-primary/20"
              >
                {project}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
