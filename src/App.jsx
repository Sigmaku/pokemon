import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [pokemonList, setPokemonList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [detail, setDetail] = useState(null);
  const [evolutions, setEvolutions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);

  // 1. Ambil List Pokemon dengan gambar
  useEffect(() => {
    const fetchPokemonWithImages = async () => {
      setLoading(true);
      try {
        const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
        const data = await response.json();
        
        // Fetch detail untuk setiap Pokemon untuk mendapatkan gambar
        const pokemonWithDetails = await Promise.all(
          data.results.map(async (pokemon) => {
            const detailRes = await fetch(pokemon.url);
            const detailData = await detailRes.json();
            return {
              id: detailData.id,
              name: pokemon.name,
              image: detailData.sprites.other['official-artwork'].front_default,
              types: detailData.types.map(t => t.type.name),
              url: pokemon.url
            };
          })
        );
        
        setPokemonList(pokemonWithDetails);
      } catch (err) {
        console.error("Error fetching Pokemon:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchPokemonWithImages();
  }, []);

  // 2. Filter Pokemon berdasarkan search
  const filteredPokemon = pokemonList.filter(pokemon => 
    pokemon.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 3. Fetch detail lengkap ketika Pokemon dipilih
  const fetchPokemonDetail = async (pokemon) => {
    setDetailLoading(true);
    setSelectedPokemon(pokemon);
    try {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemon.id}`);
      const pokeData = await res.json();
      setDetail(pokeData);

      const speciesRes = await fetch(pokeData.species.url);
      const speciesData = await speciesRes.json();

      const evoRes = await fetch(speciesData.evolution_chain.url);
      const evoData = await evoRes.json();

      let evoChain = [];
      let currentEvo = evoData.chain;
      while (currentEvo) {
        evoChain.push(currentEvo.species.name);
        currentEvo = currentEvo.evolves_to[0];
      }
      setEvolutions(evoChain);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  // 4. Close modal
  const closeModal = () => {
    setSelectedPokemon(null);
    setDetail(null);
    setEvolutions([]);
  };

  return (
    <div className="app-wrapper">
      <header className="header">
        <h1 className="title">
          <span className="pokemon-icon">⚡</span>
          Pokemon 
          <span className="pokemon-icon">🎮</span>
        </h1>
        <p className="subtitle">Discover all 151 Pokemon from Kanto region!</p>
      </header>

      <div className="search-container">
        <div className="search-box-wrapper">
          <input 
            type="text" 
            className="search-input"
            placeholder="🔍 Search Pokemon by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              ✕
            </button>
          )}
        </div>
        <div className="result-count">
          Found {filteredPokemon.length} Pokemon
        </div>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="pokeball-loader"></div>
          <p>Loading Pokemon...</p>
        </div>
      ) : (
        <div className="pokemon-grid">
          {filteredPokemon.length > 0 ? (
            filteredPokemon.map((pokemon) => (
              <div 
                key={pokemon.id} 
                className="pokemon-card"
                onClick={() => fetchPokemonDetail(pokemon)}
              >
                <div className="card-inner">
                  <div className="card-image">
                    <img src={pokemon.image} alt={pokemon.name} />
                  </div>
                  <div className="card-info">
                    <div className="pokemon-id">#{String(pokemon.id).padStart(3, '0')}</div>
                    <h3 className="pokemon-name">{pokemon.name}</h3>
                    <div className="pokemon-types">
                      {pokemon.types.map(type => (
                        <span key={type} className={`type-badge ${type}`}>
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-results">
              <div className="no-results-content">
                <span className="sad-pokemon">😢</span>
                <h3>No Pokemon Found</h3>
                <p>Try searching with a different name!</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal Detail Pokemon */}
      {selectedPokemon && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>✕</button>
            
            {detailLoading ? (
              <div className="modal-loading">
                <div className="pokeball-loader-small"></div>
                <p>Loading Pokemon details...</p>
              </div>
            ) : detail && (
              <>
                <div className="modal-header">
                  <div className="modal-pokemon-image">
                    <img src={selectedPokemon.image} alt={detail.name} />
                  </div>
                  <div className="modal-header-info">
                    <div className="pokemon-id-large">#{String(detail.id).padStart(3, '0')}</div>
                    <h2 className="pokemon-name-large">{detail.name}</h2>
                    <div className="pokemon-types-large">
                      {detail.types.map(t => (
                        <span key={t.type.name} className={`type-badge ${t.type.name}`}>
                          {t.type.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-body">
                  {/* Stats Section */}
                  <div className="stats-section">
                    <h3>📊 Base Stats</h3>
                    <div className="stats-grid">
                      {detail.stats.map(stat => (
                        <div key={stat.stat.name} className="stat-card">
                          <div className="stat-header">
                            <span className="stat-icon">
                              {stat.stat.name === 'hp' && '❤️'}
                              {stat.stat.name === 'attack' && '⚔️'}
                              {stat.stat.name === 'defense' && '🛡️'}
                              {stat.stat.name === 'special-attack' && '✨'}
                              {stat.stat.name === 'special-defense' && '🔮'}
                              {stat.stat.name === 'speed' && '⚡'}
                            </span>
                            <span className="stat-name">{stat.stat.name.toUpperCase()}</span>
                            <span className="stat-value">{stat.base_stat}</span>
                          </div>
                          <div className="stat-bar-container">
                            <div 
                              className="stat-bar" 
                              style={{ width: `${(stat.base_stat / 255) * 100}%` }}
                            >
                              <div className="stat-bar-fill"></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Info Grid */}
                  <div className="info-grid-container">
                    <div className="info-card">
                      <div className="info-icon">📏</div>
                      <div className="info-label">Height</div>
                      <div className="info-value">{detail.height / 10} m</div>
                    </div>
                    <div className="info-card">
                      <div className="info-icon">⚖️</div>
                      <div className="info-label">Weight</div>
                      <div className="info-value">{detail.weight / 10} kg</div>
                    </div>
                    <div className="info-card">
                      <div className="info-icon">⭐</div>
                      <div className="info-label">Base XP</div>
                      <div className="info-value">{detail.base_experience}</div>
                    </div>
                  </div>

                  {/* Abilities Section */}
                  <div className="abilities-section">
                    <h3>🎯 Abilities</h3>
                    <div className="abilities-grid">
                      {detail.abilities.map(ability => (
                        <div key={ability.ability.name} className="ability-card">
                          <div className="ability-name">
                            {ability.ability.name.replace('-', ' ')}
                          </div>
                          {ability.is_hidden && (
                            <div className="ability-badge">Hidden</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Evolution Chain */}
                  {evolutions.length > 1 && (
                    <div className="evolution-section">
                      <h3>🔄 Evolution Chain</h3>
                      <div className="evolution-container">
                        {evolutions.map((evo, index) => (
                          <div key={evo} className="evolution-item">
                            <div className="evolution-name">{evo}</div>
                            {index < evolutions.length - 1 && (
                              <div className="evolution-arrow">→</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;