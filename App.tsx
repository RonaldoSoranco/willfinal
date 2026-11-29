import React, { useState } from "react";
import { View, Text,  TextInput,  TouchableOpacity,  StyleSheet,  Alert, ActivityIndicator,} from "react-native";
import { fazerLogin, cadastrarUsuario } from "./src/api";

export default function App () {

const [cadastro, setCadastro] = useState(false);
const [nome, setNome] = useState("");
const [email, setEmail] = useState("");
const [senha, setSenha] = useState("");

const [carregando, setCarregando] = useState(false);

async function entrar() {
    if (!email || !senha) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    try {
      setCarregando(true);

      const dados = await fazerLogin(email, senha);

      Alert.alert("Sucesso!");

      console.log("Token:", dados.token);

    } catch (erro) {
      Alert.alert("Erro", (erro as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  async function cadastrar() {
    if (!nome || !email || !senha) {
      Alert.alert("Preencha todos os campos.");
      return;
    }

    try {
      setCarregando(true);

      await cadastrarUsuario(nome, email, senha);

      Alert.alert("Sucesso!");

      setCadastro(false);
      setNome("");
      setEmail("");
      setSenha("");

    } catch (erro) {
      Alert.alert("Erro", (erro as Error).message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.container}>

      <Text style={styles.titulo}>Minha Loja</Text>

      <Text style={styles.subtitulo}>
        {cadastro ? "Crie sua conta" : "Faça seu login"}
      </Text>

      {cadastro && (
        <TextInput
          style={styles.input}
          placeholder="Seu nome"
          value={nome}
          onChangeText={setNome}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Senha"
        value={senha}
        onChangeText={setSenha}
        secureTextEntry
      />

      <TouchableOpacity
        style={styles.botao}
        onPress={cadastro ? cadastrar : entrar}
        disabled={carregando}
      >
        {carregando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.textoBotao}>
            {cadastro ? "Criar conta" : "Entrar"}
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => setCadastro(!cadastro)}
      >
        <Text style={styles.alternar}>
          {cadastro
            ? "Já tem conta? Faça login"
            : "Não tem conta? Cadastre-se"}
        </Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    justifyContent: "center",
    padding: 25,
  },

  titulo: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    color: "#222",
  },

  subtitulo: {
    fontSize: 18,
    textAlign: "center",
    marginBottom: 30,
    marginTop: 10,
  },

  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
  },

  botao: {
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 5,
  },

  textoBotao: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  alternar: {
    textAlign: "center",
    marginTop: 25,
    color: "#2563eb",
    fontSize: 16,
  },
});