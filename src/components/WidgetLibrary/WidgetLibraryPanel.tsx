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

interface WidgetLibraryPanelProps {
  dashboardId: string;
  widgetsOnDashboard: any[];
  onClose: () => void;
}

export const WidgetLibraryPanel = ({
  dashboardId,
  widgetsOnDashboard,
  onClose,
}: WidgetLibraryPanelProps) => {
  const { data: allWidgets, isPending, isError } = useWidgets();
  const addMutation = useAddWidgetMutation({ dashboardId });

  const [searchQuery, setSearchQuery] = useState('');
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allWidgets]);

  const alreadyAddedIds = widgetsOnDashboard.map((w) => w.id);

  const handleAdd = (widgetId: string) => {
    console.log('Adding widget', widgetId);
    addMutation.mutate(widgetId);
    onClose();
  };

  const byCategory = filteredWidgets.reduce<Record<string, Widget[]>>((acc, widget) => {
    if (!acc[widget.category]) acc[widget.category] = [];
    acc[widget.category].push(widget);
    return acc;
  }, {});

  const categories = Object.keys(byCategory).sort();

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
          {filteredWidgets.length === 0 && (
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
