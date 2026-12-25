<img src="brand/matrices.svg" width="100%" alt="Three matrices with entries 1 and -1, orders 45, 53 and 55, drawn as light and dark cells">

I am an independent researcher in Poland. I search by computer for better constructions in combinatorics and discrete geometry, and publish each one with a program that checks it.

### Largest determinants of matrices with entries 1 and -1

| Order | Gain over the old lower bound | Old bound from |
|---|---|---|
| 45 | 1.869 % | 2011 |
| 53 | 2.124 % | 2003 |
| 55 | 0.875 % | 2005 |

[Matrices and code](https://github.com/Mursha3/maxdet-45-53-55) · [Note](https://doi.org/10.5281/zenodo.25624837) · [Merged in Leaps in Bounds](https://github.com/daniel-munro/leaps-in-bounds/pull/794)

### Crossing-free graphs on n points in the plane

Some point sets have at least c^n graphs of the given class, up to smaller factors. "Before" is the best published value I found.

| Class | c | Before |
|---|---|---|
| All plane graphs | 43.7749 | 42.11 |
| Connected graphs | 38.28 | 35.49 |
| Forests | 14.840 | 13.61 |
| Spanning trees | 13.236 | 12.52 |
| Path partitions | 8.665 | 7.164 |
| Path partitions without isolated points | 7.660 | 6.164 |
| Spanning cycles | 4.929 | 4.642 |
| Quadrangulations | 4.865 | 4 |
| Matchings | 4.156 | 4 |
| Perfect matchings | 3.169 | 3.093 |

Plane graphs: [code](https://github.com/Mursha3/plane-graphs) · [preprint](https://doi.org/10.5281/zenodo.25617039). The other nine: [code](https://github.com/Mursha3/crossing-free-graphs) · [preprint](https://doi.org/10.5281/zenodo.25622666)

### Autoconvolution

Second of 35 in two problems on EinsteinArena on 25 December 2026, as Mursha. [Functions and checker](https://github.com/Mursha3/autoconvolution)

### Quantum batteries

Simulations of open quantum batteries with 2 to 8 qubits. [Code](https://github.com/Mursha3/open-quantum-battery) · [Note](https://doi.org/10.5281/zenodo.25416978)

### How I work

I use AI to write code. My method is an RSI loop (recursive self-improvement): a search program runs, a fixed checker scores the result, and the next version of the program is written from the log. The searches run on Kaggle and Google Colab.
