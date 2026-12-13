import { useId, useSyncExternalStore } from 'react';
import { Label } from '~/components/ui/label';
import { Switch } from '~/components/ui/switch';
import { quizSoundsEnabledStore } from './quizSoundsEnabledStore';

export const QuizSoundToggle = () => {
  const id = useId();
  const enabled = useSyncExternalStore(
    quizSoundsEnabledStore.subscribe,
    quizSoundsEnabledStore.getSnapshot,
    quizSoundsEnabledStore.getServerSnapshot,
  );

  return (
    <div className="flex items-center gap-3">
      <Switch
        id={id}
        checked={enabled}
        onCheckedChange={(checked) => quizSoundsEnabledStore.write(checked)}
      />
      <Label htmlFor={id} className="cursor-pointer flex-col items-start">
        <span>Sound effects</span>
        <span className="text-xs font-normal text-muted-foreground">
          Play a sound when you answer
        </span>
      </Label>
    </div>
  );
};
