import React, { memo } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SegmentedControl } from '@ui/primitives/SegmentedControl';
import { Arena } from '@ui/tokens/theme';
import { keeperStyles as k, styles } from './styles';

type KeeperPickerProps = {
  value: number;
  onChange: (value: number) => void;
};

/*
 * A pergunta é sobre goleiro de aluguel, que é como o organizador pensa.
 * O valor guardado continua sendo quantos goleiros vêm pelo app (2 - alugados).
 * Antes a pergunta era "Goleiros do app" e "Nenhum" era lido como "nenhum alugado", o contrário.
 */
const OPTIONS = [
  { value: '2', label: 'Não' },
  { value: '1', label: 'Um' },
  { value: '0', label: 'Os dois' },
];

const NOTES: Record<number, string> = {
  2: 'Sem goleiro de aluguel: os goleiros estão no app, confirmam presença como os outros e o sorteio põe um em cada time.',
  1: 'Um goleiro de aluguel e um do app. O do app vai para o time de média menor; o de aluguel não ocupa vaga nem entra na média.',
  0: 'Os dois goleiros são de aluguel: não ocupam vaga e ficam fora do sorteio. O app sorteia só os jogadores de linha.',
};

/** Goleiros da partida: às vezes o grupo contrata goleiro de fora, que não está no app. O pagamento dele fica com o admin. */
function KeeperPickerComponent({ value, onChange }: KeeperPickerProps) {
  const goal = (n: number) => {
    const fromApp = value >= n;
    return (
      <View style={[k.goal, fromApp ? k.goalApp : k.goalHired]}>
        <Ionicons name={fromApp ? 'phone-portrait-outline' : 'hand-left-outline'} size={18} color={fromApp ? Arena.neon : Arena.warning} />
        <View>
          <Text style={k.goalSmall}>Goleiro {n}</Text>
          <Text style={[k.goalValue, !fromApp && k.goalValueHired]}>{fromApp ? 'Do app' : 'De aluguel'}</Text>
        </View>
      </View>
    );
  };

  return (
    <View>
      <Text style={styles.label}>Vai ter goleiro de aluguel?</Text>
      <SegmentedControl options={OPTIONS} value={String(value)} onChange={(next) => onChange(Number(next))} />
      <View style={k.goals}>{goal(1)}{goal(2)}</View>
      <Text style={k.note}>{NOTES[value]}</Text>
    </View>
  );
}

export const KeeperPicker = memo(KeeperPickerComponent);
