import { createContext, useContext, useState, ReactNode } from "react";
import { Carrinho } from "./api";

type ContextoCarrinho = {
  carrinho: Carrinho | null;
  setCarrinho: (carrinho: Carrinho) => void;
};

const CarrinhoContext = createContext<ContextoCarrinho>(
  {} as ContextoCarrinho
);

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [carrinho, setCarrinho] = useState<Carrinho | null>(null);

  return (
    <CarrinhoContext.Provider value={{ carrinho, setCarrinho }}>
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  return useContext(CarrinhoContext);
}