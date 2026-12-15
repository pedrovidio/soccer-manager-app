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

const OPTIONS = [
  { value: '2', label: 'Os dois' },
  { value: '1', label: 'Só um' },
  { value: '0', label: 'Nenhum' },
];

const NOTES: Record<number, string> = {
  2: 'Os dois goleiros estão no app: confirmam presença como os outros e o sorteio põe um em cada time.',
  1: 'Um goleiro vem pelo app e o outro é contratado. O do app vai para o time de média menor; o contratado não ocupa vaga nem entra na média.',
  0: 'Os dois goleiros são contratados: não ocupam vaga e ficam fora do sorteio. O app sorteia só os jogadores de linha.',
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
          <Text style={[k.goalValue, !fromApp && k.goalValueHired]}>{fromApp ? 'Do app' : 'Contratado'}</Text>
        </View>
      </View>
    );
  };

  return (
    <View>
      <Text style={styles.label}>Goleiros do app</Text>
      <SegmentedControl options={OPTIONS} value={String(value)} onChange={(next) => onChange(Number(next))} />
      <View style={k.goals}>{goal(1)}{goal(2)}</View>
      <Text style={k.note}>{NOTES[value]}</Text>
    </View>
  );
}

export const KeeperPicker = memo(KeeperPickerComponent);
