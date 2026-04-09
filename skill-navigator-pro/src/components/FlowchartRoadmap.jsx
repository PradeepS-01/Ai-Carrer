
import React, { useMemo, useCallback } from 'react';
import { ReactFlow, Background, Controls, Handle, Position, MarkerType } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { cn } from '@/lib/utils';
import { Brain, Trophy, Star, Lock } from 'lucide-react';

const CustomNode = ({ data }) => {
    const isBeginner = data.level === 'Beginner';
    const isIntermediate = data.level === 'Intermediate';
    const isAdvanced = data.level === 'Advanced';

    return (
        <div
            className={cn(
                "group relative px-6 py-4 rounded-2xl border-2 transition-all duration-300 w-[240px] shadow-sm hover:shadow-xl cursor-pointer",
                data.isCompleted
                    ? "bg-emerald-500/10 border-emerald-500 shadow-emerald-500/10"
                    : "bg-card border-primary/30 hover:border-primary shadow-primary/5"
            )}
            onClick={() => data.onNodeClick(data.label, data.level)}
        >
            <Handle type="target" position={Position.Top} className="!w-2 !h-2 !bg-primary border-none opacity-0 group-hover:opacity-100 transition-opacity" />

            <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between mb-1">
                    <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border",
                        isBeginner ? "text-blue-500 border-blue-500/20 bg-blue-500/5" :
                            isIntermediate ? "text-purple-500 border-purple-500/20 bg-purple-500/5" :
                                "text-amber-500 border-amber-500/20 bg-amber-500/5"
                    )}>
                        {data.level}
                    </span>
                    {data.isCompleted ? (
                        <Trophy className="h-4 w-4 text-emerald-500" />
                    ) : (
                        <Star className="h-4 w-4 text-primary animate-pulse" />
                    )}
                </div>

                <h3 className="text-sm font-black text-foreground leading-tight">
                    {data.label}
                </h3>

                <p className="text-[11px] text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                    {data.subSkills?.slice(0, 3).join(', ') || 'Learn the core concepts and modern practices.'}
                </p>
            </div>

            <Handle type="source" position={Position.Bottom} className="!w-2 !h-2 !bg-primary border-none opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
    );
};

const nodeTypes = {
    custom: CustomNode,
};

const FlowchartRoadmap = ({ roadmapData, completedTopics, onNodeClick }) => {
    const { nodes, edges } = useMemo(() => {
        const generatedNodes = [];
        const generatedEdges = [];

        let yOffset = 0;
        const horizontalSpacing = 300;
        const verticalSpacing = 150;

        roadmapData.roadmap.forEach((level, levelIndex) => {
            level.topics.forEach((topic, topicIndex) => {
                const nodeId = `node-${level.level}-${topicIndex}`;
                const isCompleted = completedTopics.has(topic.topic_name);

                // Logic for unlocking: first node is unlocked, or previous node is completed
                // For simplicity, let's unlock based on sequence in the array
                const flatIndex = generatedNodes.length;
                const isUnlocked = true;

                generatedNodes.push({
                    id: nodeId,
                    type: 'custom',
                    position: { x: (topicIndex % 2 === 0 ? 0 : horizontalSpacing), y: yOffset },
                    data: {
                        label: topic.topic_name,
                        level: level.level,
                        subSkills: topic.sub_skills,
                        isCompleted,
                        isUnlocked,
                        onNodeClick
                    },
                });

                if (generatedNodes.length > 1) {
                    const prevNodeId = generatedNodes[generatedNodes.length - 2].id;
                    generatedEdges.push({
                        id: `edge-${prevNodeId}-${nodeId}`,
                        source: prevNodeId,
                        target: nodeId,
                        type: 'smoothstep',
                        animated: isUnlocked && !isCompleted,
                        style: {
                            stroke: isCompleted ? '#10b981' : isUnlocked ? '#3b82f6' : '#94a3b8',
                            strokeWidth: 3,
                            opacity: isUnlocked ? 1 : 0.4
                        },
                        markerEnd: {
                            type: MarkerType.ArrowClosed,
                            color: isCompleted ? '#10b981' : isUnlocked ? '#3b82f6' : '#94a3b8',
                        },
                    });
                }

                yOffset += verticalSpacing;
            });
        });

        return { nodes: generatedNodes, edges: generatedEdges };
    }, [roadmapData, completedTopics, onNodeClick]);

    return (
        <div className="h-[800px] w-full bg-muted/5 rounded-3xl border shadow-inner relative overflow-hidden group">
            <div className="absolute top-6 left-6 z-10 flex flex-col gap-2">
                <div className="flex items-center gap-3 bg-background/80 backdrop-blur-md px-4 py-2 rounded-2xl border shadow-sm">
                    <Brain className="h-5 w-5 text-primary" />
                    <span className="text-sm font-bold tracking-tight">AI Flowchart Explorer</span>
                </div>
                <div className="flex items-center gap-4 bg-background/80 backdrop-blur-md px-4 py-2 rounded-2xl border shadow-sm text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> Beginner</div>
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-purple-500" /> Intermediate</div>
                    <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-amber-500" /> Advanced</div>
                </div>
            </div>

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                fitView
                className="bg-transparent"
                minZoom={0.2}
                maxZoom={1.5}
            >
                <Background color="#888" variant="dots" gap={20} size={1} opacity={0.1} />
                <Controls showInteractive={false} className="bg-background border shadow-xl rounded-xl overflow-hidden" />
            </ReactFlow>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] bg-background/80 backdrop-blur-md px-6 py-2 rounded-full border shadow-sm">
                    Scroll to Zoom • Drag to Explore • Click Topics to Learn
                </p>
            </div>
        </div>
    );
};

export default FlowchartRoadmap;
