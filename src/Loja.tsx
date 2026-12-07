import Botao from "./componentes/Botao";
import CampoTexto from "./componentes/CampoTexto";
import { SafeAreaView } from "react-native-safe-area-context";
import { cores, formatarPreco, ui } from "./estilosLoja";

import { useState, useEffect, useEffectEvent } from "react";

import {
  View,
  Text,
  FlatList,
  Image,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from "react-native";

import {
  Produto,
  Categoria,
  buscarProdutos,
  buscarCategorias,
  buscarCarrinho,
} from "./api";

import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { Rotas } from "../App";
import { useCarrinho } from "./CarrinhoRepository";

type Props = {
  token: string;
  sair: () => void;
};

export default function Loja({ token, sair }: Props) {
  const navigation = useNavigation<NativeStackNavigationProp<Rotas>>();

  const { carrinho, setCarrinho } = useCarrinho();

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  async function carregarProdutos() {
    prepararBusca();
    await buscarCatalogo();
  }

  function prepararBusca() {
    setCarregando(true);
    setErro("");
  }

  async function buscarCatalogo() {
    try {
      const dados = await buscarProdutos(token, busca, categoria);

      setProdutos(dados);

    } catch (erro) {
      if ((erro as Error).message === "SESSAO_EXPIRADA") {
        Alert.alert("Sessão expirada", "Faça login novamente.");
        sair();
      } else {
        setErro((erro as Error).message);
      }
    } finally {
      setCarregando(false);
    }
  }

  const tratarErroInicial = useEffectEvent((erro: unknown) => {
    const mensagem = (erro as Error).message;
    if (mensagem === "SESSAO_EXPIRADA") {
      sair();
    } else {
      Alert.alert("Erro", mensagem);
    }
  });

  const carregarCatalogoInicial = useEffectEvent(buscarCatalogo);

  useEffect(() => {
    void carregarCatalogoInicial();
  }, [token, categoria]);

  useEffect(() => {
    let ativo = true;

    function tratarErro(erro: unknown) {
      if (ativo) tratarErroInicial(erro);
    }

    void buscarCategorias(token).then((dados) => {
      if (ativo) setCategorias(dados);
    }).catch(tratarErro);

    void buscarCarrinho(token).then((dados) => {
      if (ativo) setCarrinho(dados);
    }).catch(tratarErro);

    return () => { ativo = false; };
  }, [token, setCarrinho]);

  return (
    <SafeAreaView style={ui.tela}>
      <View style={styles.cabecalho}>
        <View style={styles.cabecalhoInterno}>
          <View style={ui.linha}>
            <Text accessibilityRole="header" style={styles.titulo}>Minha Loja</Text>
            <Botao
              variante="personalizado"
              style={styles.carrinho}
              onPress={() => navigation.navigate("Carrinho")}
            >
              <Text style={styles.acao}>Carrinho</Text>
              <Text style={styles.contador}>{carrinho?.quantidadeTotal ?? 0}</Text>
            </Botao>
            <Botao variante="personalizado" onPress={sair} style={styles.sair} estiloTexto={styles.acao} titulo="Sair" />
          </View>
          <View style={styles.busca}>
            <CampoTexto
              variante="busca"
              placeholder="Buscar produtos"
              value={busca}
              onChangeText={setBusca}
              onSubmitEditing={carregarProdutos}
              returnKeyType="search"
            />
            <Botao variante="personalizado" onPress={carregarProdutos} estiloTexto={styles.buscar} titulo="Buscar" />
          </View>
        </View>
      </View>

      <View style={ui.pagina}>
        <View style={styles.filtros}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtrosConteudo}>
            {[{ id: "", nome: "Todas" }, ...categorias].map((item) => {
              const ativo = categoria === item.id;
              return (
                <Botao
                  key={item.id}
                  variante="personalizado"
                  style={[styles.filtro, ativo && styles.filtroAtivo]}
                  onPress={() => {
                    if (ativo) return;
                    prepararBusca();
                    setCategoria(item.id);
                  }}
                  titulo={item.nome}
                  estiloTexto={[styles.rotuloFiltro, ativo && styles.acao]}
                />
              );
            })}
          </ScrollView>
        </View>

        {carregando ? (
          <View style={ui.estado}><ActivityIndicator size="large" color={cores.marca} /></View>
        ) : erro ? (
          <View style={ui.estado}>
            <Text style={[ui.apoio, ui.centro]}>{erro}</Text>
            <Botao variante="link" onPress={carregarProdutos} titulo="Tentar novamente" />
          </View>
        ) : (
          <FlatList
            data={produtos}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.lista}
            columnWrapperStyle={styles.colunas}
            ListHeaderComponent={
              <View style={styles.catalogo}>
                <Text accessibilityRole="header" style={ui.titulo}>Produtos</Text>
                <Text style={ui.apoio}>{produtos.length} {produtos.length === 1 ? "resultado" : "resultados"}</Text>
              </View>
            }
            ListEmptyComponent={<View style={ui.cartao}><Text style={ui.apoio}>Nenhum produto encontrado.</Text></View>}
            renderItem={({ item }) => (
              <Botao
                variante="personalizado"
                style={styles.card}
                onPress={() => navigation.navigate("Detalhes", { id: item.id })}
              >
                <Image source={{ uri: item.imagem }} style={styles.imagem} resizeMode="contain" />
                <View style={styles.informacoes}>
                  <Text style={ui.nome} numberOfLines={2}>{item.nome}</Text>
                  <Text style={ui.preco}>{formatarPreco(item.preco)}</Text>
                  <Text style={styles.verProduto}>Ver produto ›</Text>
                </View>
              </Botao>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  cabecalho: { backgroundColor: cores.marca, paddingHorizontal: 16, paddingVertical: 14 },
  cabecalhoInterno: { alignSelf: "center", width: "100%", maxWidth: 928, gap: 14 },
  titulo: { flex: 1, color: cores.superficie, fontSize: 24, fontWeight: "900", letterSpacing: -0.6 },
  carrinho: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingHorizontal: 10, borderRadius: 12, backgroundColor: "#253396" },
  contador: { color: cores.marca, backgroundColor: cores.claro, borderRadius: 12, overflow: "hidden", paddingHorizontal: 7, paddingVertical: 3, fontWeight: "800" },
  acao: { color: cores.superficie, fontWeight: "800" },
  sair: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  busca: { minHeight: 50, borderRadius: 14, backgroundColor: cores.superficie, flexDirection: "row", alignItems: "center" },
  buscar: { color: cores.marca, fontWeight: "800", padding: 14 },
  filtros: { backgroundColor: cores.fundo },
  filtrosConteudo: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  filtro: { minHeight: 44, justifyContent: "center", paddingHorizontal: 15, borderRadius: 22, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.superficie },
  filtroAtivo: { backgroundColor: cores.marca, borderColor: cores.marca },
  rotuloFiltro: { color: cores.texto, fontWeight: "700" },
  lista: { paddingHorizontal: 16, paddingBottom: 20, gap: 12 },
  colunas: { gap: 12 },
  catalogo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 8, gap: 8 },
  card: { flexGrow: 0, flexShrink: 1, flexBasis: "50%", backgroundColor: cores.superficie, borderColor: cores.borda, borderWidth: 1, borderRadius: 18, overflow: "hidden" },
  imagem: { width: "100%", aspectRatio: 1.2, maxHeight: 250, backgroundColor: cores.superficie },
  informacoes: { flex: 1, borderTopWidth: 1, borderTopColor: cores.borda, padding: 12, gap: 8 },
  verProduto: { color: cores.marca, fontWeight: "700", marginTop: "auto", paddingTop: 4 },
});
