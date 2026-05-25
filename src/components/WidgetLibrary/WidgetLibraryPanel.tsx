// ISSUE N2 — useRef imported but never used
import { useEffect, useRef, useState } from 'react';
import { Widget } from '~/types/widget.types';
import { useWidgets } from '~/queries/widgets/useWidgets';
import { useAddWidgetMutation } from '~/queries/widgets/useAddWidgetMutation';
import { Button } from '~/shared/components/Button';
import { LoadingSpinner } from '~/shared/components/LoadingSpinner';
import { FlexColumn, FlexMiddle } from '~/shared/components/Flex';
import { theme } from '~/theme';
import { WidgetLibraryItem } from './WidgetLibraryItem';
import {
  CategoryLabel,
  ErrorMessage,
  Overlay,
  Panel,
  PanelBody,
  PanelHeader,
  PanelTitle,
  SearchInput,
  SearchWrapper,
} from './widgetLibrary.styles';

// ISSUE H3 — widgetsOnDashboard typed as any[]
interface WidgetLibraryPanelProps {
  dashboardId: string;
  widgetsOnDashboard: any[];
  onClose: () => void;
}

// ISSUE M4 — component handles data fetching, filtering, grouping, and rendering;
// the widget list rendering should be extracted into a separate WidgetLibraryList component
export const WidgetLibraryPanel = ({
  dashboardId,
  widgetsOnDashboard,
  onClose,
}: WidgetLibraryPanelProps) => {
  const { data: allWidgets, isPending, isError } = useWidgets();
  const addMutation = useAddWidgetMutation({ dashboardId });

  const [searchQuery, setSearchQuery] = useState('');
  // ISSUE H1 — filteredWidgets stored in state + synced via useEffect
  // should be derived with useMemo
  const [filteredWidgets, setFilteredWidgets] = useState<Widget[]>([]);

  useEffect(() => {
    if (!allWidgets) return;
    setFilteredWidgets(
      allWidgets.filter(
        (w) =>
          // ISSUE N6 — searchQuery not trimmed; "  abc  " won't match "abc"
          w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          w.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );
    // ISSUE H4 — searchQuery missing from dependency array
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allWidgets]);

  // ISSUE M1 — filtering + search logic should live in a dedicated hook (e.g. useWidgetSearch.ts)

  // ISSUE M2 — O(n) lookup on every render; should be a Set
  const alreadyAddedIds = widgetsOnDashboard.map((w) => w.id);

  // ISSUE M6 — handleAdd not wrapped in useCallback; new reference on every render
  // means memo on WidgetLibraryItem never prevents re-renders
  const handleAdd = (widgetId: string) => {
    // ISSUE N1 — console.log left in
    console.log('Adding widget', widgetId);
    addMutation.mutate(widgetId);
    onClose();
  };

  // ISSUE M7 — byCategory and categories are computed before the isPending/isError early returns;
  // this work runs on every render even when the component is going to return early
  const byCategory = filteredWidgets.reduce<Record<string, Widget[]>>((acc, widget) => {
    if (!acc[widget.category]) acc[widget.category] = [];
    acc[widget.category].push(widget);
    return acc;
  }, {});

  const categories = Object.keys(byCategory).sort();

  // ISSUE M3 — Overlay + Panel + PanelHeader duplicated in every early return;
  // should extract a shared PanelShell component
  if (isPending) {
    return (
      <Overlay onClick={onClose}>
        <Panel onClick={(e) => e.stopPropagation()}>
          <PanelHeader>
            <PanelTitle>Widget Library</PanelTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </PanelHeader>
          <FlexMiddle style={{ flex: 1 }}>
            {/* ISSUE N7 — magic number; should use a named constant or LoadingSpinner's default size */}
            <LoadingSpinner size={32} />
          </FlexMiddle>
        </Panel>
      </Overlay>
    );
  }

  if (isError) {
    return (
      <Overlay onClick={onClose}>
        <Panel onClick={(e) => e.stopPropagation()}>
          <PanelHeader>
            <PanelTitle>Widget Library</PanelTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              ✕
            </Button>
          </PanelHeader>
          <ErrorMessage>Failed to load widgets.</ErrorMessage>
        </Panel>
      </Overlay>
    );
  }

  return (
    <Overlay onClick={onClose}>
      <Panel onClick={(e) => e.stopPropagation()}>
        <PanelHeader>
          <PanelTitle>Widget Library</PanelTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </PanelHeader>

        <SearchWrapper>
          <SearchInput
            placeholder="Search widgets…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoFocus
          />
        </SearchWrapper>

        <PanelBody>
          {/* ISSUE H2 — filteredWidgets is [] on first render before data loads,
              so "No widgets found" flashes briefly during the initial fetch */}
          {filteredWidgets.length === 0 && (
            // ISSUE N8 — inline style mixed with styled-components; should be a styled component.
            <FlexMiddle
              style={{ flex: 1, flexDirection: 'column', gap: theme.spaces.md }}
            >
              <p style={{ color: theme.colors.text.muted, fontSize: theme.fontSize.md }}>
                No widgets found
              </p>
            </FlexMiddle>
          )}

          {categories.map((category) => (
            <FlexColumn key={category} gap={theme.spaces.md}>
              <CategoryLabel>{category}</CategoryLabel>
              {byCategory[category].map((widget, index) => (
                // ISSUE N3 — index used as key instead of widget.id
                <WidgetLibraryItem
                  key={index}
                  widget={widget}
                  isAdded={alreadyAddedIds.includes(widget.id)}
                  isAdding={addMutation.isPending && addMutation.variables === widget.id}
                  onAdd={handleAdd}
                />
              ))}
            </FlexColumn>
          ))}
        </PanelBody>
      </Panel>
    </Overlay>
  );
};
