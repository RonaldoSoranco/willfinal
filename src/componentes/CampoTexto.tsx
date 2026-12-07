import { StyleSheet, Text, TextInput, View } from "react-native";
import type { TextInputProps } from "react-native";
import { cores, ui } from "../estilosLoja";

type Props = TextInputProps & {
  rotulo?: string;
  variante?: "padrao" | "busca";
};

export default function CampoTexto({
  rotulo,
  variante = "padrao",
  style,
  ...props
}: Props) {
  const campo = (
    <TextInput
      placeholderTextColor={cores.secundario}
      {...props}
      style={[styles.campo, styles[variante], style]}
    />
  );

  if (!rotulo) return campo;

  return (
    <View style={styles.rotulo}>
      <Text style={ui.nome}>{rotulo}</Text>
      {campo}
    </View>
  );
}

const styles = StyleSheet.create({
  rotulo: { gap: 6 },
  campo: { minHeight: 50, paddingHorizontal: 14, color: cores.texto, fontSize: 16 },
  padrao: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    paddingVertical: 10,
  },
  busca: { flex: 1 },
});
