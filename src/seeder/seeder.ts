// if (mode === "upload") {
//   if (Deno.env.get("API") === undefined) {
//     console.log("API env variable not defined, aborting the upload.");
//     return;
//   }
//
//   console.log(`Starting uploading.
//   `);
//
//   try {
//     const initialPokemonData = Deno.readTextFileSync("pokemon.json");
//     const pokemonData: Pokemon[] = JSON.parse(initialPokemonData);
//
//     if (pokemonData.length === 0) {
//       throw new Error("Pokemon array lenght is zero");
//     }
//
//     const evolessPokemonData = pokemonData.map((pokemon) => {
//       pokemon.next_evolution = null;
//       return pokemon;
//     });
//
//     await cleanDatabase();
//     uploadPokemon(evolessPokemonData);
//     // await updatePokemon(pokemonData)
//     console.log(`Uploaded successfully.`);
//   } catch (error) {
//     console.log(`Got ${error} during update`);
//   }
//
//   // load data from pokemon.json
//   // prepare evoless data
//   //
//   // Then proceede with upload sequence
//   //
//   // first load all the data
//   // then delete all the data
//   //
//   // then upload evoless data
//   // then go through the normal data and assign evolutions
//   //
//   // then profit ??
//   //
//   // check if data not null
//   //
//   //
//
//   return;
// }
