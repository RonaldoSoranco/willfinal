import { SafeAreaView } from "react-native-safe-area-context";
import { cores, formatarPreco, ui } from "./estilosLoja";

import { useState, useEffect, useEffectEvent } from "react";

import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";

import {
  Produto,
  buscarProduto,
  adicionarAoCarrinho,
} from "./api";

import { useCarrinho } from "./CarrinhoRepository";

type Props = {
  token: string;
  id: number;
  sair: () => void;
};

export default function Detalhes({ token, id, sair }: Props) {
  const { setCarrinho } = useCarrinho();

  const [produto, setProduto] = useState<Produto | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [adicionando, setAdicionando] = useState(false);

  async function carregarProduto() {
    setCarregando(true);
    setErro("");
    await consultarProduto();
  }

  async function consultarProduto() {
    try {
      const dados = await buscarProduto(token, id);
      setProduto(dados);

    } catch (erro) {
      if ((erro as Error).message === "SESSAO_EXPIRADA") {
        sair();
      } else {
        setErro((erro as Error).message);
      }
    } finally {
      setCarregando(false);
    }
  }

async function adicionar() {
  console.log("adicionarAoCarrinho:", typeof adicionarAoCarrinho);
  console.log("setCarrinho:", typeof setCarrinho);

  try {
    setAdicionando(true);

    const dados = await adicionarAoCarrinho(token, id, 1);

    setCarrinho(dados);

    Alert.alert("Sucesso", "Produto adicionado ao carrinho!");

  } catch (erro) {
    console.log("ERRO COMPLETO:", erro);

    if ((erro as Error).message === "SESSAO_EXPIRADA") {
      sair();
    } else {
      Alert.alert("Erro", (erro as Error).message);
    }
  } finally {
    setAdicionando(false);
  }
}

  const carregarProdutoInicial = useEffectEvent(consultarProduto);

  useEffect(() => {
    void carregarProdutoInicial();
  }, [token, id]);

  if (carregando || erro || !produto) {
    return (
      <View style={[ui.tela, ui.estado]}>
        {carregando ? <ActivityIndicator size="large" color={cores.marca} /> : (
          <>
            <Text style={[ui.apoio, ui.centro]}>{erro || "Produto indisponível."}</Text>
            <TouchableOpacity onPress={carregarProduto}><Text style={ui.link}>Tentar novamente</Text></TouchableOpacity>
          </>
        )}
      </View>
    );
  }

  const disponivel = produto.estoque > 0;
  const desativado = adicionando || !disponivel;

  return (
    <SafeAreaView edges={["bottom"]} style={ui.tela}>
      <View style={ui.pagina}>
        <ScrollView contentContainerStyle={ui.conteudo}>
          <View style={ui.cartao}>
            <Image source={{ uri: produto.imagem }} style={styles.imagem} resizeMode="contain" />
          </View>
          <View style={ui.cartao}>
            <Text accessibilityRole="header" style={ui.titulo}>{produto.nome}</Text>
            <Text style={styles.preco}>{formatarPreco(produto.preco)}</Text>
            <Text style={[styles.estoque, !disponivel && styles.indisponivel]}>
              {disponivel ? `${produto.estoque} em estoque` : "Sem estoque"}
            </Text>
          </View>
          {!!produto.descricao && (
            <View style={ui.cartao}>
              <Text accessibilityRole="header" style={ui.nome}>Descrição do produto</Text>
              <Text style={ui.apoio}>{produto.descricao}</Text>
            </View>
          )}
        </ScrollView>
        <View style={ui.rodape}>
          <TouchableOpacity
            accessibilityRole="button"
            style={[ui.botao, desativado && ui.desativado]}
            onPress={adicionar}
            disabled={desativado}
          >
            <Text style={ui.textoBotao}>
              {adicionando ? "Adicionando…" : disponivel ? "Adicionar ao carrinho" : "Produto indisponível"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  imagem: { width: "100%", aspectRatio: 1.2, maxHeight: 360 },
  preco: { color: cores.marca, fontSize: 32, fontWeight: "900" },
  estoque: { alignSelf: "flex-start", backgroundColor: cores.fundoSucesso, color: cores.sucesso, fontWeight: "700", borderRadius: 12, overflow: "hidden", paddingVertical: 6, paddingHorizontal: 10 },
  indisponivel: { backgroundColor: cores.fundo, color: cores.secundario },
});
