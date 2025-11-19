export class Mapa {
  constructor(elementId) {
    this.mapa = L.map(elementId).setView([-14.235, -51.9253], 4);

    // Adiciona o tileLayer do Leaflet
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap",
    }).addTo(this.mapa);

    // Mapeamento sigla -> nome do estado
    this.siglaParaNome = {
      AC: "Acre",
      AL: "Alagoas",
      AP: "Amapá",
      AM: "Amazonas",
      BA: "Bahia",
      CE: "Ceará",
      DF: "Distrito Federal",
      ES: "Espírito Santo",
      GO: "Goiás",
      MA: "Maranhão",
      MT: "Mato Grosso",
      MS: "Mato Grosso do Sul",
      MG: "Minas Gerais",
      PA: "Pará",
      PB: "Paraíba",
      PR: "Paraná",
      PE: "Pernambuco",
      PI: "Piauí",
      RJ: "Rio de Janeiro",
      RN: "Rio Grande do Norte",
      RS: "Rio Grande do Sul",
      RO: "Rondônia",
      RR: "Roraima",
      SC: "Santa Catarina",
      SP: "São Paulo",
      SE: "Sergipe",
      TO: "Tocantins",
    };
  }

  // Função pra definir cor baseada nos casos
  getCor(casos) {
    if (casos > 100000) return "#e60000"; 
    if (casos > 10000) return "#ff8c00"; 
    if (casos > 4000) return "#ffea00"; 
    return "#7fff00"; 
  }

  async renderizar(dados) {
    // Carrega o GeoJSON dos estados
    const geojsonResponse = await fetch("br_estados.json");
    const geojson = await geojsonResponse.json();

    L.geoJSON(geojson, {
      style: (feature) => {
        const nomeEstado = feature.properties.name;
        const caso = dados.find(
          (d) => this.siglaParaNome[d.estado] === nomeEstado
        );
        const casos = caso ? caso.casos : 0;

        return {
          fillColor: this.getCor(casos),
          weight: 1,
          color: "#333",
          fillOpacity: 0.6,
        };
      },
      onEachFeature: (feature, layer) => {
        const nomeEstado = feature.properties.name;
        const caso = dados.find(
          (d) => this.siglaParaNome[d.estado] === nomeEstado
        );
        const casos = caso ? caso.casos : 0;

        const formatador = new Intl.NumberFormat("pt-BR");

        const casosFormatados = formatador.format(casos);

        if(casos <= 100){
          layer.bindPopup(`<b>${nomeEstado}</b><br>Casos: < ${casosFormatados}`);
        }
        else{
          layer.bindPopup(`<b>${nomeEstado}</b><br>Casos: ${casosFormatados}`);
        }
      },
    }).addTo(this.mapa);

    // Adiciona legenda
    this.criarLegenda();
  }

  criarLegenda() {
    const legenda = L.control({ position: "bottomright" });

    legenda.onAdd = () => {
      const div = L.DomUtil.create("div", "info legend");

      const ranges = [
        { cor: "#ff0909ff", label: "+10.000" },
        { cor: "#ff8c00", label: "4.000 - 10.000" },
        { cor: "#ffea00", label: "100 - 4.000" },
        { cor: "#7fff00", label: "< 100" },
      ];

      let html = `<h4>Casos de Dengue</h4>`;

      ranges.forEach((r) => {
        html += `
        <div style="display:flex; align-items:center; margin-bottom:3px;">
          <div style="
            background:${r.cor}; 
            width: 20px; 
            height: 20px; 
            border: 1px solid #333;
            margin-right: 5px;
          "></div>
          <span>${r.label}</span>
        </div>
      `;
      });

      div.innerHTML = html;
      div.style.padding = "10px";
      div.style.background = "white";
      div.style.boxShadow = "0 0 5px #999";
      div.style.borderRadius = "5px";

      return div;
    };

    legenda.addTo(this.mapa);
  }
}
