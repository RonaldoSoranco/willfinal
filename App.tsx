import React, { useState, useEffect } from "react";
import Loja from "./src/Loja";
import Detalhes from "./src/Detalhes";
import Carrinho from "./src/Carrinho";
import * as SecureStore from "expo-secure-store";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";

import { fazerLogin, cadastrarUsuario } from "./src/api";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { CarrinhoProvider } from "./src/CarrinhoRepository";
import { cores, ui } from "./src/estilosLoja";

export type Rotas = {
  Loja: undefined;
  Detalhes: { id: number };
  Carrinho: undefined;
};

const Stack = createNativeStackNavigator<Rotas>();

export default function App() {
  const [cadastro, setCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [contaCriada, setContaCriada] = useState(false);

  useEffect(() => {
    if (Platform.OS === "web") return;

    async function carregarToken() {
      try {
        const tokenSalvo = await SecureStore.getItemAsync("token");
        setToken(tokenSalvo);
      } catch {
        setMensagem("Não foi possível restaurar a sessão. Entre novamente.");
      }
    }

    carregarToken();
  }, []);

  async function entrar() {
    setContaCriada(false);
    if (!email || !senha) {
      setMensagem("Preencha o e-mail e a senha.");
      return;
    }

    try {
      setCarregando(true);
      setMensagem("");

      const dados = await fazerLogin(email, senha);

      if (Platform.OS !== "web") {
        await SecureStore.setItemAsync("token", dados.token);
      }

      setToken(dados.token);

    } catch (erro) {
      setMensagem((erro as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  async function cadastrar() {
    if (!nome || !email || !senha) {
      setMensagem("Preencha todos os campos.");
      return;
    }

    try {
      setCarregando(true);
      setMensagem("");

      await cadastrarUsuario(nome, email, senha);

      setContaCriada(true);

      setCadastro(false);
      setNome("");
      setEmail("");
      setSenha("");

    } catch (erro) {
      setMensagem((erro as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  async function sair() {
    if (Platform.OS !== "web") {
      await SecureStore.deleteItemAsync("token");
    }

    setToken(null);
    setNome("");
    setEmail("");
    setSenha("");
    setCadastro(false);
    setMensagem("");
    setContaCriada(false);
  }

  if (token) {
    return (
      <CarrinhoProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Loja"
            screenOptions={{
              headerStyle: { backgroundColor: cores.superficie },
              headerTintColor: cores.marca,
              headerTitleStyle: { color: cores.texto, fontWeight: "800" },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: cores.fundo },
            }}
          >

            <Stack.Screen
              name="Loja"
              options={{ headerShown: false }}
            >
              {() => (
                <Loja token={token} sair={sair} />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Detalhes"
              options={{ title: "Detalhes do produto" }}
            >
              {({ route }) => (
                <Detalhes
                  key={route.params.id}
                  token={token}
                  id={route.params.id}
                  sair={sair}
                />
              )}
            </Stack.Screen>

            <Stack.Screen
              name="Carrinho"
              options={{ title: "Meu carrinho" }}
            >
              {() => (
                <Carrinho token={token} sair={sair} />
              )}
            </Stack.Screen>

          </Stack.Navigator>
        </NavigationContainer>
      </CarrinhoProvider>
    );
  }

  return (
    <KeyboardAvoidingView style={ui.tela} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.painel}>
          <View style={styles.marca}>
            <Text style={styles.titulo}>Minha Loja</Text>
          </View>

          <View style={styles.formulario}>
            <Text accessibilityRole="header" style={ui.titulo}>
              {cadastro ? "Crie sua conta" : "Entre na sua conta"}
            </Text>

            {cadastro && (
              <View style={styles.campo}>
                <Text style={ui.nome}>Nome</Text>
                <TextInput
                  accessibilityLabel="Nome"
                  style={styles.input}
                  value={nome}
                  onChangeText={setNome}
                  autoComplete="name"
                />
              </View>
            )}

            <View style={styles.campo}>
              <Text style={ui.nome}>E-mail</Text>
              <TextInput
                accessibilityLabel="E-mail"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.campo}>
              <Text style={ui.nome}>Senha</Text>
              <TextInput
                accessibilityLabel="Senha"
                style={styles.input}
                value={senha}
                onChangeText={setSenha}
                autoComplete={cadastro ? "new-password" : "current-password"}
                secureTextEntry
              />
            </View>

            {!!mensagem && <Text accessibilityRole="alert" style={styles.erro}>{mensagem}</Text>}
            {contaCriada && <Text accessibilityRole="alert" style={styles.sucesso}>Conta criada. Entre para acessar a loja.</Text>}

            <TouchableOpacity
              accessibilityRole="button"
              style={[ui.botao, carregando && ui.desativado]}
              onPress={cadastro ? cadastrar : entrar}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color={cores.superficie} />
              ) : (
                <Text style={ui.textoBotao}>{cadastro ? "Criar conta" : "Entrar na loja"}</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              disabled={carregando}
              onPress={() => {
                setCadastro(!cadastro);
                setMensagem("");
                setContaCriada(false);
              }}
            >
              <Text style={[ui.link, ui.centro]}>
                {cadastro ? "Já tem conta? Entre" : "Crie sua conta"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", paddingHorizontal: 20, paddingVertical: 48 },
  painel: {
    width: "100%",
    maxWidth: 448,
    alignSelf: "center",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
    overflow: "hidden",
  },
  marca: { backgroundColor: cores.marca, paddingHorizontal: 24, paddingVertical: 28 },
  titulo: { fontSize: 32, fontWeight: "900", color: cores.superficie, letterSpacing: -0.7 },
  formulario: { padding: 24, gap: 16 },
  campo: { gap: 6 },
  input: {
    backgroundColor: cores.fundo,
    color: cores.texto,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 16,
  },
  erro: { color: cores.erro, fontSize: 14, lineHeight: 20 },
  sucesso: { color: cores.sucesso, fontSize: 14, lineHeight: 20 },
});
