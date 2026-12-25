import { useGuideContext } from '~/features/guides/GuideContext';
import { type ComboEnder } from '~/features/guides/GuideData';
import { ComboColumns } from './ComboColumns';
import { GuideSection } from './GuideSection';

type ComboEndersProps = {
  comboEnders: ComboEnder[];
};
export const ComboEnders = ({ comboEnders }: ComboEndersProps) => {
  const { texts } = useGuideContext();
  const ofType = (type: ComboEnder['type']) =>
    comboEnders.filter((c) => c.type === type);
  return (
    <GuideSection section="comboEnders">
      <ComboColumns
        columns={[
          { title: texts.carryEnders, combos: ofType('carry') },
          { title: texts.floorBreakEnders, combos: ofType('floor_break') },
          { title: texts.wallBreakEnders, combos: ofType('wall_break') },
        ]}
      />
    </GuideSection>
  );
};
