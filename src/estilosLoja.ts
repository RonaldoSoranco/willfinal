import { StyleSheet } from "react-native";

export const cores = {
  fundo: "#F3F5F9",
  superficie: "#FFFFFF",
  texto: "#17233D",
  secundario: "#516078",
  borda: "#E1E6EF",
  marca: "#3042B8",
  destaque: "#E9EDFF",
  claro: "#E6EAFF",
  sucesso: "#126445",
  fundoSucesso: "#E1F6EB",
  erro: "#A82940",
};

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatarPreco = (centavos: number) => moeda.format(centavos / 100);

export const ui = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  pagina: { width: "100%", maxWidth: 960, alignSelf: "center", flex: 1 },
  conteudo: { padding: 16, gap: 14 },
  cartao: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: "800" },
  nome: { color: cores.texto, fontSize: 16, fontWeight: "700" },
  apoio: { color: cores.secundario, fontSize: 14, lineHeight: 20 },
  preco: { color: cores.marca, fontSize: 22, fontWeight: "800" },
  botao: {
    backgroundColor: cores.marca,
    minHeight: 50,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  textoBotao: { color: cores.superficie, fontWeight: "800", fontSize: 15 },
  desativado: { backgroundColor: "#626C83" },
  link: { color: cores.marca, fontWeight: "800", paddingVertical: 12 },
  estado: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24, gap: 12 },
  centro: { textAlign: "center" },
  linha: { flexDirection: "row", alignItems: "center", gap: 12 },
  flex: { flex: 1 },
  rodape: {
    backgroundColor: cores.superficie,
    borderTopColor: cores.borda,
    borderTopWidth: 1,
    padding: 16,
    gap: 10,
  },
});
