import { staticListKey } from '~/utils/staticListKey';

/** Splits a command at commas so long strings can wrap nicely */
export const CommandText = ({ command }: { command: string }) =>
  command.split(',').map((part, index, array) => (
    <span key={staticListKey(index)} className="inline-block">
      {part}
      {index < array.length - 1 && (
        <>
          ,<wbr />
        </>
      )}
    </span>
  ));
