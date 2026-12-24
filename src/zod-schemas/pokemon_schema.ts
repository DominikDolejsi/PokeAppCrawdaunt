import { z } from "@zod/zod";
import { isPokemonType } from "../types.ts";

export const pokemonSchema = z.object({
  name: z.string().nonempty(),
  index: z.coerce.number().positive(),
  category: z.string().nonempty(),
  form: z.string().nonempty().nullable(),
  gender: z.int().gte(0).lt(4),
  generation: z.coerce.number().positive(),
  type: z.array(
    z.string().nonempty().toLowerCase().refine(
      (val) => isPokemonType(val),
      {
        error: (iss) => `Wrong pokemon type: ${iss.input}`,
      },
    ),
  ).min(1).max(2),
  flavor_text: z.array(z.string().trim().nonempty()).min(1).max(2),
  artwork: z.string().nonempty(),
  home_sprite: z.string().nonempty().nullable().default(null),
  home_sprite_shiny: z.string().nonempty().nullable().default(null),
  home_sprite_female: z.string().nonempty().nullable().default(null),
  home_sprite_female_shiny: z.string().nonempty().nullable().default(null),
  next_evolution: z.array(z.number()).nullable().default(null),
});

export type Pokemon = z.infer<typeof pokemonSchema>;

export const pokemonDataSchema = z.array(pokemonSchema);

export type PokemonData = z.infer<typeof pokemonDataSchema>;
