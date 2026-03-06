import { useEffect, useMemo, useRef, useState } from 'react';
import { type Paper } from '../data/papers';
import { diagramForPaper, type DiagramNodeSpec, type DiagramSpec } from '../diagramSpecs';

type ArchitectureDiagramProps = {
  paper: Paper;
};

type DiagramCanvasProps = {
  paper: Paper;
  detailed: boolean;
  activeNodeId: string | null;
  activeEdgeId: string | null;
  onActiveNodeChange: (nodeId: string | null) => void;
  onActiveEdgeChange: (edgeId: string | null) => void;
};

type EdgeTooltipState = {
  edgeId: string;
  x: number;
  y: number;
} | null;

const COMPACT_NODE_WIDTH = 144;
const COMPACT_NODE_HEIGHT = 80;
const DETAILED_NODE_WIDTH = 176;
const DETAILED_NODE_HEIGHT = 96;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildNodeMarkup(node: DiagramNodeSpec) {
  return `
    <div class="architecture-node architecture-node-${node.variant}" data-testid="architecture-node-${escapeHtml(node.label)}" tabindex="0">
      <div class="architecture-node-head">
        <span class="architecture-node-icon" aria-hidden="true">${escapeHtml(node.icon)}</span>
        <span class="architecture-node-category">${escapeHtml(node.category)}</span>
      </div>
      <strong class="architecture-node-title">${escapeHtml(node.label)}</strong>
      <div class="architecture-node-tooltip" role="tooltip">
        <div class="architecture-hover-topline">
          <span class="architecture-hover-icon">${escapeHtml(node.icon)}</span>
          <strong>${escapeHtml(node.label)}</strong>
        </div>
        <span class="architecture-tooltip-category">${escapeHtml(node.category)}</span>
        <p>${escapeHtml(node.detail)}</p>
      </div>
    </div>
  `;
}

function toG6Data(spec: DiagramSpec, detailed: boolean) {
  const nodeWidth = detailed ? DETAILED_NODE_WIDTH : COMPACT_NODE_WIDTH;
  const nodeHeight = detailed ? DETAILED_NODE_HEIGHT : COMPACT_NODE_HEIGHT;

  return {
    nodes: spec.nodes.map((node) => ({
      id: node.id,
      type: 'html',
      data: {
        label: node.label,
        detail: node.detail,
        category: node.category,
        icon: node.icon,
        variant: node.variant,
      },
      style: {
        size: [nodeWidth, nodeHeight] as [number, number],
        dx: -nodeWidth / 2,
        dy: -nodeHeight / 2,
        innerHTML: buildNodeMarkup(node),
      },
    })),
    edges: spec.edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      data: {
        label: edge.label,
      },
    })),
  };
}

function buildEdgeSummary(spec: DiagramSpec, edgeId: string) {
  const edge = spec.edges.find((item) => item.id === edgeId);
  if (!edge) return null;

  const source = spec.nodes.find((item) => item.id === edge.source);
  const target = spec.nodes.find((item) => item.id === edge.target);

  return {
    title: edge.label,
    detail:
      edge.detail ??
      `${source?.label ?? edge.source} sends ${edge.label} information into ${target?.label ?? edge.target}.`,
  };
}

function getRelativePointerPosition(event: any, container: HTMLDivElement) {
  const rect = container.getBoundingClientRect();
  const clientX =
    event?.clientX ??
    event?.originalEvent?.clientX ??
    event?.nativeEvent?.clientX ??
    event?.srcEvent?.clientX ??
    event?.pointerEvent?.clientX ??
    rect.left + rect.width / 2;
  const clientY =
    event?.clientY ??
    event?.originalEvent?.clientY ??
    event?.nativeEvent?.clientY ??
    event?.srcEvent?.clientY ??
    event?.pointerEvent?.clientY ??
    rect.top + rect.height / 2;

  return {
    x: Math.max(24, Math.min(rect.width - 24, clientX - rect.left)),
    y: Math.max(24, Math.min(rect.height - 24, clientY - rect.top)),
  };
}

function DiagramCanvas({
  paper,
  detailed,
  activeNodeId,
  activeEdgeId,
  onActiveNodeChange,
  onActiveEdgeChange,
}: DiagramCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const graphRef = useRef<any>(null);
  const spec = useMemo(() => diagramForPaper(paper, true), [paper]);
  const defaultNodeId = spec.nodes.find((item) => item.id === 'core')?.id ?? spec.nodes[0]?.id ?? null;
  const nodeWidth = detailed ? DETAILED_NODE_WIDTH : COMPACT_NODE_WIDTH;
  const nodeHeight = detailed ? DETAILED_NODE_HEIGHT : COMPACT_NODE_HEIGHT;
  const [edgeTooltip, setEdgeTooltip] = useState<EdgeTooltipState>(null);

  useEffect(() => {
    let cancelled = false;

    async function mount() {
      const { EdgeEvent, Graph, NodeEvent } = await import('@antv/g6');
      if (cancelled || !containerRef.current) return;

      const graph = new Graph({
        container: containerRef.current,
        autoResize: true,
        data: toG6Data(spec, detailed),
        animation: false,
        autoFit: {
          type: 'view',
          animation: false,
        },
        padding: detailed ? 52 : 34,
        zoomRange: detailed ? [0.3, 2] : [0.3, 1.2],
        layout: {
          type: 'dagre',
          rankdir: 'LR',
          nodeSize: [nodeWidth, nodeHeight],
          nodesep: detailed ? 86 : 60,
          ranksep: detailed ? 176 : 132,
          marginx: detailed ? 56 : 40,
          marginy: detailed ? 48 : 36,
          controlPoints: true,
          begin: [0, 0],
        },
        behaviors: [{ type: 'drag-canvas' }, { type: 'zoom-canvas' }],
        node: {
          type: 'html',
          style: {
            port: false,
          },
        },
        edge: {
          type: 'polyline',
          style: {
            stroke: 'rgba(255, 255, 255, 0.42)',
            lineWidth: 1.8,
            radius: 14,
            endArrow: true,
            endArrowFill: 'rgba(255, 255, 255, 0.42)',
            endArrowSize: 8,
            router: {
              type: 'shortest-path',
              enableObstacleAvoidance: true,
              startDirections: ['right'],
              endDirections: ['left'],
              gridSize: 14,
              offset: 24,
            },
            label: true,
            labelText: (datum: { data?: { label?: string } }) => datum.data?.label ?? '',
            labelPlacement: 'center',
            labelFill: '#eef3fb',
            labelFontSize: 11,
            labelBackground: true,
            labelBackgroundFill: 'rgba(9, 13, 22, 0.94)',
            labelBackgroundRadius: 6,
            labelPadding: [3, 6],
          },
        },
      });

      graphRef.current = graph;

      graph.on(NodeEvent.POINTER_ENTER, (event: any) => {
        setEdgeTooltip(null);
        onActiveEdgeChange(null);
        onActiveNodeChange(event.target.id);
      });
      graph.on(NodeEvent.POINTER_MOVE, (event: any) => {
        setEdgeTooltip(null);
        onActiveEdgeChange(null);
        onActiveNodeChange(event.target.id);
      });
      graph.on(NodeEvent.POINTER_LEAVE, () => {
        onActiveNodeChange(null);
      });
      graph.on(EdgeEvent.POINTER_ENTER, (event: any) => {
        if (containerRef.current) {
          setEdgeTooltip({
            edgeId: event.target.id,
            ...getRelativePointerPosition(event, containerRef.current),
          });
        }
        onActiveNodeChange(null);
        onActiveEdgeChange(event.target.id);
      });
      graph.on(EdgeEvent.POINTER_MOVE, (event: any) => {
        if (containerRef.current) {
          setEdgeTooltip({
            edgeId: event.target.id,
            ...getRelativePointerPosition(event, containerRef.current),
          });
        }
        onActiveNodeChange(null);
        onActiveEdgeChange(event.target.id);
      });
      graph.on(EdgeEvent.POINTER_LEAVE, () => {
        setEdgeTooltip(null);
        onActiveEdgeChange(null);
      });

      await graph.render();
      await graph.fitView();

      if (!cancelled && defaultNodeId && !activeNodeId && !activeEdgeId) {
        onActiveNodeChange(defaultNodeId);
      }
    }

    void mount();

    return () => {
      cancelled = true;
      setEdgeTooltip(null);
      graphRef.current?.destroy();
      graphRef.current = null;
    };
  }, [spec, detailed]);

  useEffect(() => {
    const graph = graphRef.current;
    if (!graph) return;

    const nodeState = Object.fromEntries(
      spec.nodes.map((node) => [node.id, node.id === activeNodeId ? ['active'] : []]),
    );
    const edgeState = Object.fromEntries(
      spec.edges.map((edge) => [edge.id, edge.id === activeEdgeId ? ['active'] : []]),
    );

    void graph.setElementState({ ...nodeState, ...edgeState }, false);
  }, [activeNodeId, activeEdgeId, spec.nodes, spec.edges]);

  return (
    <div className={detailed ? 'architecture-canvas detailed architecture-g6' : 'architecture-canvas compact architecture-g6'}>
      <div ref={containerRef} className="architecture-g6-surface" />
      {edgeTooltip ? (
        <div
          className="architecture-edge-tooltip-overlay architecture-node-tooltip"
          role="tooltip"
          style={{ left: edgeTooltip.x, top: edgeTooltip.y }}
        >
          <div className="architecture-hover-topline">
            <span className="architecture-hover-icon">ED</span>
            <strong>{buildEdgeSummary(spec, edgeTooltip.edgeId)?.title}</strong>
          </div>
          <span className="architecture-tooltip-category">Connection</span>
          <p>{buildEdgeSummary(spec, edgeTooltip.edgeId)?.detail}</p>
        </div>
      ) : null}
    </div>
  );
}

export function ArchitectureDiagram({ paper }: ArchitectureDiagramProps) {
  const [expanded, setExpanded] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const [activeEdgeId, setActiveEdgeId] = useState<string | null>(null);
  const fullSpec = useMemo(() => diagramForPaper(paper, true), [paper]);
  const defaultNode = fullSpec.nodes.find((item) => item.id === 'core') ?? fullSpec.nodes[0];
  const activeNode = fullSpec.nodes.find((item) => item.id === activeNodeId) ?? defaultNode;
  const activeEdge = activeEdgeId ? buildEdgeSummary(fullSpec, activeEdgeId) : null;

  useEffect(() => {
    setExpanded(false);
    setActiveNodeId(defaultNode?.id ?? null);
    setActiveEdgeId(null);
  }, [paper.id, defaultNode?.id]);

  return (
    <>
      <section className="architecture-panel">
        <div className="architecture-header">
          <div>
            <p className="section-kicker">Model Diagram</p>
            <h3>High-level architecture</h3>
          </div>
          <button
            type="button"
            className="architecture-expand-button"
            onClick={() => setExpanded(true)}
            aria-label={`Expand ${paper.shortTitle} architecture diagram`}
          >
            Expand
          </button>
        </div>

        <DiagramCanvas
          paper={paper}
          detailed={false}
          activeNodeId={activeNodeId}
          activeEdgeId={activeEdgeId}
          onActiveNodeChange={setActiveNodeId}
          onActiveEdgeChange={setActiveEdgeId}
        />

        <div className="architecture-inspector">
          <span className="architecture-inspector-label">
            {activeEdge ? 'Active edge' : activeNodeId ? 'Active node' : 'Hover a node'}
          </span>
          <p>{activeEdge ? `${activeEdge.title}: ${activeEdge.detail}` : activeNode.detail}</p>
        </div>
      </section>

      {expanded ? (
        <div className="architecture-modal-backdrop" onClick={() => setExpanded(false)}>
          <div
            className="architecture-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`${paper.shortTitle} detailed architecture`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="architecture-modal-header">
              <div>
                <p className="section-kicker">Expanded Diagram</p>
                <h3>{paper.shortTitle} architecture breakdown</h3>
              </div>
              <button type="button" className="architecture-close-button" onClick={() => setExpanded(false)}>
                Close
              </button>
            </div>

            <div className="architecture-modal-body architecture-modal-body-grid">
              <div className="architecture-modal-diagram-wrap">
                <DiagramCanvas
                  paper={paper}
                  detailed
                  activeNodeId={activeNodeId}
                  activeEdgeId={activeEdgeId}
                  onActiveNodeChange={setActiveNodeId}
                  onActiveEdgeChange={setActiveEdgeId}
                />
              </div>
              <aside className="architecture-modal-inspector">
                <h4>{activeEdge ? activeEdge.title : activeNode.label}</h4>
                <p>{activeEdge ? activeEdge.detail : activeNode.detail}</p>
                <div className="architecture-inspector-meta">
                  <span>{paper.temporalScope}</span>
                  <span>{paper.cameraMode}</span>
                  <span>{paper.associationStyle}</span>
                </div>
              </aside>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
