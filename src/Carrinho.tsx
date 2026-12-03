import { SafeAreaView } from "react-native-safe-area-context";
import { cores, formatarPreco, ui } from "./estilosLoja";

import { useState, useEffect, useEffectEvent } from "react";

import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";

import {
  ItemCarrinho,
  FormaPagamento,
  OpcaoPagamento,
  Compra,
  alterarQuantidade,
  removerDoCarrinho,
  buscarCarrinho,
  buscarFormasPagamento,
  finalizarCompra,
} from "./api";

import { useCarrinho } from "./CarrinhoRepository";
import { useNavigation } from "@react-navigation/native";

type Props = {
  token: string;
  sair: () => void;
};

export default function Carrinho({ token, sair }: Props) {
  const navigation = useNavigation();

  const { carrinho, setCarrinho } = useCarrinho();

  const [carregando, setCarregando] = useState(false);

  const [formas, setFormas] = useState<OpcaoPagamento[]>([]);

  const [pagamento, setPagamento] = useState<FormaPagamento | null>(null);

  const [compra, setCompra] = useState<Compra | null>(null);

  const [carregandoFormas, setCarregandoFormas] = useState(true);

  const [erroFormas, setErroFormas] = useState("");

  function tratarErro(erro: unknown) {
    if ((erro as Error).message === "SESSAO_EXPIRADA") {
      sair();
    } else {
      Alert.alert("Erro", (erro as Error).message);
    }
  }

  async function carregarCarrinho() {
    try {
      setCarregando(true);

      const dados = await buscarCarrinho(token);

      setCarrinho(dados);

    } catch (erro) {
      tratarErro(erro);
    } finally {
      setCarregando(false);
    }
  }

  async function carregarFormas() {
    setCarregandoFormas(true);
    setErroFormas("");
    await consultarFormas();
  }

  async function consultarFormas() {
    try {
      const dados = await buscarFormasPagamento(token);

      setFormas(dados);

    } catch (erro) {
      if ((erro as Error).message === "SESSAO_EXPIRADA") {
        sair();
      } else {
        setErroFormas((erro as Error).message);
      }
    } finally {
      setCarregandoFormas(false);
    }
  }

  const carregarFormasIniciais = useEffectEvent(consultarFormas);

  useEffect(() => {
    void carregarFormasIniciais();
  }, [token]);

  async function atualizar(item: ItemCarrinho, quantidade: number) {
    try {
      setCarregando(true);

      if (quantidade === 0) {
        const dados = await removerDoCarrinho(
          token,
          item.produtoId
        );

        setCarrinho(dados);

      } else {
        const dados = await alterarQuantidade(
          token,
          item.produtoId,
          quantidade
        );

        setCarrinho(dados);
      }

    } catch (erro) {
      tratarErro(erro);
    } finally {
      setCarregando(false);
    }
  }

  async function finalizar() {
    if (!pagamento || !carrinho || carrinho.itens.length === 0) {
      return;
    }

    try {
      setCarregando(true);

      const dados = await finalizarCompra(token, pagamento);

      setCompra(dados);

      setCarrinho({
        usuarioId: dados.usuarioId,
        itens: [],
        quantidadeTotal: 0,
        total: 0,
      });

    } catch (erro) {
      tratarErro(erro);
    } finally {
      setCarregando(false);
    }
  }

  if (compra) {
    const nomePagamento = formas.find((forma) => forma.id === compra.formaPagamento)?.nome;
    const dataPedido = new Date(compra.criadaEm);
    return (
      <SafeAreaView edges={["bottom"]} style={ui.tela}>
        <View style={ui.pagina}>
          <FlatList
            data={compra.itens}
            keyExtractor={(item) => String(item.produtoId)}
            contentContainerStyle={ui.conteudo}
            ListHeaderComponent={
              <View style={styles.cabecalhoPedido}>
                <View style={[ui.cartao, styles.confirmacao]}>
                  <Text style={styles.selo}>✓</Text>
                  <Text accessibilityRole="header" style={ui.titulo}>Compra confirmada!</Text>
                  <Text selectable style={ui.apoio}>Pedido #{compra.id}</Text>
                  {Number.isFinite(dataPedido.getTime()) && (
                    <Text style={ui.apoio}>{dataPedido.toLocaleDateString("pt-BR")}</Text>
                  )}
                </View>
                <Text accessibilityRole="header" style={ui.titulo}>Itens do pedido</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={[ui.cartao, styles.item]}>
                <Image source={{ uri: item.imagem }} style={styles.imagem} resizeMode="contain" />
                <View style={styles.informacoes}>
                  <Text style={ui.nome}>{item.nome}</Text>
                  <Text style={ui.apoio}>Quantidade: {item.quantidade}</Text>
                  <Text style={styles.subtotal}>{formatarPreco(item.subtotal)}</Text>
                </View>
              </View>
            )}
            ListFooterComponent={
              <View style={ui.cartao}>
                <Text accessibilityRole="header" style={ui.nome}>Resumo do pedido</Text>
                <View style={ui.linha}>
                  <Text style={[ui.apoio, ui.flex]}>Forma de pagamento</Text>
                  <Text style={ui.nome}>{nomePagamento ?? compra.formaPagamento}</Text>
                </View>
                <View style={ui.linha}>
                  <Text style={[ui.apoio, ui.flex]}>Quantidade total</Text>
                  <Text style={ui.nome}>{compra.quantidadeTotal}</Text>
                </View>
                <View style={[ui.linha, styles.totalPedido]}>
                  <Text style={[ui.nome, ui.flex]}>Total do pedido</Text>
                  <Text style={ui.preco}>{formatarPreco(compra.total)}</Text>
                </View>
              </View>
            }
          />
          <View style={ui.rodape}>
            <TouchableOpacity accessibilityRole="button" style={ui.botao} onPress={() => navigation.goBack()}>
              <Text style={ui.textoBotao}>Voltar para a loja</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (!carrinho || carrinho.itens.length === 0) {
    return (
      <SafeAreaView edges={["bottom"]} style={ui.tela}>
        <View style={ui.estado}>
          <Text accessibilityRole="header" style={[ui.titulo, ui.centro]}>
            {carrinho ? "Seu carrinho está vazio" : "Carrinho ainda não carregado"}
          </Text>
          {carrinho ? (
            <TouchableOpacity accessibilityRole="button" style={ui.botao} onPress={() => navigation.goBack()}>
              <Text style={ui.textoBotao}>Ver produtos</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity accessibilityRole="button" onPress={carregarCarrinho} disabled={carregando}>
              <Text style={ui.link}>{carregando ? "Carregando…" : "Tentar novamente"}</Text>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const desativado = carregando || pagamento === null;

  return (
    <SafeAreaView edges={["bottom"]} style={ui.tela}>
      <View style={ui.pagina}>
        <FlatList
          data={carrinho.itens}
          keyExtractor={(item) => String(item.produtoId)}
          contentContainerStyle={ui.conteudo}
          ListHeaderComponent={
            <View style={ui.linha}>
              <Text accessibilityRole="header" style={[ui.titulo, ui.flex]}>Itens da compra</Text>
              <Text style={ui.apoio}>
                {carrinho.quantidadeTotal} {carrinho.quantidadeTotal === 1 ? "unidade" : "unidades"}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[ui.cartao, styles.item]}>
              <Image source={{ uri: item.imagem }} style={styles.imagem} resizeMode="contain" />
              <View style={styles.informacoes}>
                <Text style={ui.nome}>{item.nome}</Text>
                <Text style={ui.apoio}>{formatarPreco(item.preco)} por unidade</Text>
                <Text style={styles.subtotal}>{formatarPreco(item.subtotal)}</Text>
                <View style={styles.acoesItem}>
                  <View style={styles.quantidade}>
                    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Diminuir quantidade de ${item.nome}`} style={styles.ajuste} disabled={carregando} onPress={() => atualizar(item, item.quantidade - 1)}>
                      <Text style={styles.operador}>−</Text>
                    </TouchableOpacity>
                    <Text style={ui.nome}>{item.quantidade}</Text>
                    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Aumentar quantidade de ${item.nome}`} style={styles.ajuste} disabled={carregando} onPress={() => atualizar(item, item.quantidade + 1)}>
                      <Text style={styles.operador}>+</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Remover ${item.nome}`} disabled={carregando} onPress={() => atualizar(item, 0)}>
                    <Text style={styles.remover}>Remover</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          ListFooterComponent={
            <View style={ui.cartao}>
              <Text accessibilityRole="header" style={ui.nome}>Forma de pagamento</Text>
              {carregandoFormas ? (
                <ActivityIndicator color={cores.marca} />
              ) : erroFormas ? (
                <>
                  <Text style={ui.apoio}>{erroFormas}</Text>
                  <TouchableOpacity onPress={carregarFormas}><Text style={ui.link}>Tentar novamente</Text></TouchableOpacity>
                </>
              ) : formas.length === 0 ? (
                <Text style={ui.apoio}>Nenhuma forma de pagamento disponível.</Text>
              ) : (
                formas.map((forma) => {
                  const selecionado = pagamento === forma.id;
                  return (
                    <TouchableOpacity
                      key={forma.id}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selecionado, disabled: carregando }}
                      disabled={carregando}
                      style={[styles.pagamento, selecionado && styles.pagamentoAtivo]}
                      onPress={() => setPagamento(forma.id)}
                    >
                      <View style={[styles.radio, selecionado && styles.radioAtivo]}>
                        {selecionado && <View style={styles.marcador} />}
                      </View>
                      <Text style={[ui.nome, ui.flex]}>{forma.nome}</Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          }
        />

        <View style={ui.rodape}>
          <View style={ui.linha}>
            <Text style={[ui.nome, ui.flex]}>Total da compra</Text>
            <Text style={ui.preco}>{formatarPreco(carrinho.total)}</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            style={[ui.botao, desativado && ui.desativado]}
            disabled={desativado}
            onPress={finalizar}
          >
            <Text style={ui.textoBotao}>{carregando ? "Aguarde…" : "Finalizar compra"}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: "row", gap: 12 },
  imagem: { width: 68, height: 76, borderRadius: 12, backgroundColor: cores.fundo },
  informacoes: { flex: 1, gap: 4 },
  subtotal: { color: cores.marca, fontWeight: "800", fontSize: 17 },
  acoesItem: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 6 },
  quantidade: { flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 12, backgroundColor: cores.destaque },
  ajuste: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  operador: { color: cores.marca, fontWeight: "800", fontSize: 20 },
  remover: { color: cores.erro, paddingVertical: 12, fontWeight: "700" },
  pagamento: { ...ui.linha, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, minHeight: 50, padding: 12 },
  pagamentoAtivo: { backgroundColor: cores.destaque, borderColor: cores.marca },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: cores.secundario, alignItems: "center", justifyContent: "center" },
  radioAtivo: { borderColor: cores.marca },
  marcador: { width: 10, height: 10, borderRadius: 5, backgroundColor: cores.marca },
  cabecalhoPedido: { gap: 16 },
  confirmacao: { backgroundColor: cores.fundoSucesso, borderColor: cores.fundoSucesso, alignItems: "center", paddingVertical: 24 },
  selo: { color: cores.sucesso, backgroundColor: cores.superficie, borderRadius: 24, overflow: "hidden", fontSize: 22, fontWeight: "900", width: 48, lineHeight: 48, textAlign: "center" },
  totalPedido: { borderTopWidth: 1, borderTopColor: cores.borda, paddingTop: 10 },
});
