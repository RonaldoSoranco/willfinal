import { ActivityIndicator, Text, TouchableOpacity } from "react-native";
import type { StyleProp, TextStyle, TouchableOpacityProps } from "react-native";
import { cores, ui } from "../estilosLoja";

type Props = TouchableOpacityProps & {
  titulo?: string;
  variante?: "principal" | "link" | "personalizado";
  carregando?: boolean;
  estiloTexto?: StyleProp<TextStyle>;
};

export default function Botao({
  titulo,
  variante = "principal",
  carregando = false,
  estiloTexto,
  children,
  disabled,
  style,
  ...props
}: Props) {
  const principal = variante === "principal";
  const desativado = disabled || carregando;
  const textoPadrao = principal ? ui.textoBotao : variante === "link" ? ui.link : undefined;

  return (
    <TouchableOpacity
      {...props}
      disabled={desativado}
      style={[principal && ui.botao, principal && desativado && ui.desativado, style]}
    >
      {carregando ? (
        <ActivityIndicator color={principal ? cores.superficie : cores.marca} />
      ) : titulo !== undefined ? (
        <Text style={[textoPadrao, estiloTexto]}>{titulo}</Text>
      ) : (
        children
      )}
    </TouchableOpacity>
  );
}
