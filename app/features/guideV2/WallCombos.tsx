import { useGuideContext } from '~/features/guides/GuideContext';
import { type WallCombo } from '~/features/guides/GuideData';
import { ComboColumns } from './ComboColumns';
import { GuideSection } from './GuideSection';

type WallCombosProps = {
  wallCombos: WallCombo[];
};
export const WallCombos = ({ wallCombos }: WallCombosProps) => {
  const { texts } = useGuideContext();
  const ofType = (type: WallCombo['type']) =>
    wallCombos.filter((c) => c.type === type);
  return (
    <GuideSection section="wallCombos">
      <ComboColumns
        columns={[
          { title: texts.normalWallCombos, combos: ofType('normal') },
          { title: texts.tornadoWallCombos, combos: ofType('tornado') },
        ]}
      />
    </GuideSection>
  );
};
