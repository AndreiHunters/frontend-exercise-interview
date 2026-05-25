import { memo } from 'react';
import { Widget } from '~/types/widget.types';
import { Button } from '~/shared/components/Button';
import { ChartView } from '~/shared/components/ChartView';
import {
  Badge,
  BadgeRow,
  ChartPreview,
  ItemContainer,
  ItemContent,
  ItemHeader,
  ItemTitle,
} from './widgetLibrary.styles';

interface WidgetLibraryItemProps {
  widget: Widget;
  isAdded: boolean;
  isAdding: boolean;
  onAdd: (widgetId: string) => void;
}

const WidgetLibraryItem = memo(({
  widget,
  isAdded,
  isAdding,
  onAdd,
}: WidgetLibraryItemProps) => {
  let buttonLabel = isAdded ? 'Added' : 'Add';

  return (
    <ItemContainer>
      <ItemHeader>
        <ItemContent>
          <ItemTitle>{widget.title}</ItemTitle>
          <BadgeRow>
            <Badge>{widget.category}</Badge>
            <Badge>{widget.properties.chartType}</Badge>
          </BadgeRow>
        </ItemContent>
        <Button
          variant={isAdded ? 'secondary' : 'primary'}
          size="sm"
          disabled={isAdded}
          isLoading={isAdding}
          onClick={() => onAdd(widget.id)}
        >
          {buttonLabel}
        </Button>
      </ItemHeader>

      {widget.data && widget.data.length > 0 && (
        <ChartPreview>
          <ChartView widget={widget} height={100} />
        </ChartPreview>
      )}
    </ItemContainer>
  );
});

WidgetLibraryItem.displayName = 'WidgetLibraryItem';

export { WidgetLibraryItem };
