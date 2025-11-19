import { Mapa } from "./Mapa.js";

class App {
  constructor() {
    this.dados = [];
    this.mapa = new Mapa("mapa-dengue");
  }

  async iniciar() {
    await this.carregarDados();
    await this.atualizarView();
  }

  async carregarDados() {
    const resposta = await fetch("dados.json");
    this.dados = await resposta.json();
  }

  async atualizarView() {
    await this.mapa.renderizar(this.dados);

  }
}

const app = new App();
app.iniciar();
