const API = process.env.EXPO_PUBLIC_API_URL;

export type Usuario = {

id: number;
nome:string;
email: string;

};

export type RespostaLogin = {

token: string;
usuario: Usuario;

};