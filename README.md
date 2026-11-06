# The Art Institute of Chicago

The Art Institute of Chicago is a private, nonprofit art museum and research institution in Chicago, Illinois. 
Founded in 1879, it is one of the oldest and largest art museums in the United States. They own and maintain 
thousands of pieces, from artworks to books to sculptures. The objective of this project is to create a museum 
archive website that stores all the art from the Art Institute of Chicago.  

## Contributors

- Zoya Ahmad ([@zahmad](https://github.com/ahmazoya))
- Amie Binan ([@Flippyfun02](https://github.com/Flippyfun02))
- Chenxin Du ([@cx807](https://github.com/cx807))
- Darlina Phan ([@dar-th0va-dar](https://github.com/dar-th0va-dar))

## Project Structure

```
root/
├── backend
│   ├── README.md
│   ├── app/
│   ├── database/
│   ├── main.py
│   ├── pyproject.toml
│   └── uv.lock
├── frontend/
│   ├── README.md
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── public/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── main.tsx
│   │   ├── services/
│   │   ├── styles/
│   │   └── types.ts
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── package-lock.json
└── package.json
```

## Getting Started

Follow these steps to install the dependencies and start the development environment.

### Prerequisites

- Node.js (v18+)
- npm (v8+)
- Astral uv package manager
- Access to the project's Supabase instance

### 1. Install Frontend Dependencies
From the **root directory** of the project, run the following command to install the node packages:
```bash
npm install
```

### 2. Sync Backend Dependencies
Navigate into the `backend` folder and synchronize your Python environment using `uv`:
```bash
cd backend
uv sync
```

### 3. Start the Development Server
Return to the **root directory** and launch the development servers:
```bash
cd ..
npm run dev
```

# Indexing

## Without

Without Indexing: 

```sql
select * from artwork 
```

| QUERY PLAN                                                                                             |
| ------------------------------------------------------------------------------------------------------ |
| Seq Scan on artwork  (cost=0.00..17.03 rows=403 width=178) (actual time=0.014..0.086 rows=402 loops=1) |
| Planning Time: 0.512 ms                                                                                |
| Execution Time: 0.189 ms                                                                               |


```sql
-- (mimics filter query for artist=John Gossage and gallery=Photography and Media)
SELECT aw.*, ar.artist_name, g.gallery_title
FROM artwork aw
LEFT JOIN artist  ar ON ar.artist_id  = aw.artist_id
LEFT JOIN gallery g  ON g.gallery_id  = aw.gallery_id
WHERE aw.artist_id IN (SELECT artist_id FROM artist WHERE artist_name = 'John Gossage')
  AND aw.gallery_id IN ( SELECT gallery_id FROM gallery WHERE gallery_title = 'Photography and Media')
  AND aw.year_made >= 0
  AND aw.year_made <= 9999
ORDER BY aw.year_made, aw.artwork_id; 
```

| QUERY PLAN                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Sort  (cost=28.07..28.08 rows=1 width=612) (actual time=0.454..0.458 rows=5 loops=1)                                                           |
|   Sort Key: aw.year_made, aw.artwork_id                                                                                                        |
|   Sort Method: quicksort  Memory: 26kB                                                                                                         |
|   ->  Nested Loop  (cost=7.79..28.06 rows=1 width=612) (actual time=0.263..0.406 rows=5 loops=1)                                               |
|         ->  Nested Loop Left Join  (cost=7.64..27.81 rows=1 width=612) (actual time=0.253..0.386 rows=5 loops=1)                               |
|               ->  Nested Loop Left Join  (cost=7.50..27.61 rows=1 width=194) (actual time=0.242..0.364 rows=5 loops=1)                         |
|                     ->  Hash Join  (cost=7.35..27.44 rows=1 width=178) (actual time=0.216..0.325 rows=5 loops=1)                               |
|                           Hash Cond: ((aw.artist_id)::text = (artist.artist_id)::text)                                                         |
|                           ->  Seq Scan on artwork aw  (cost=0.00..19.05 rows=392 width=178) (actual time=0.023..0.152 rows=391 loops=1)        |
|                                 Filter: ((year_made >= 0) AND (year_made <= 9999))                                                             |
|                                 Rows Removed by Filter: 11                                                                                     |
|                           ->  Hash  (cost=7.34..7.34 rows=1 width=6) (actual time=0.066..0.067 rows=1 loops=1)                                 |
|                                 Buckets: 1024  Batches: 1  Memory Usage: 9kB                                                                   |
|                                 ->  Seq Scan on artist  (cost=0.00..7.34 rows=1 width=6) (actual time=0.025..0.061 rows=1 loops=1)             |
|                                       Filter: ((artist_name)::text = 'John Gossage'::text)                                                     |
|                                       Rows Removed by Filter: 346                                                                              |
|                     ->  Index Scan using artist_pkey on artist ar  (cost=0.15..0.18 rows=1 width=22) (actual time=0.007..0.007 rows=1 loops=5) |
|                           Index Cond: ((artist_id)::text = (aw.artist_id)::text)                                                               |
|               ->  Index Scan using gallery_pkey on gallery g  (cost=0.14..0.20 rows=1 width=536) (actual time=0.003..0.004 rows=1 loops=5)     |
|                     Index Cond: ((gallery_id)::text = (aw.gallery_id)::text)                                                                   |
|         ->  Index Scan using gallery_pkey on gallery  (cost=0.14..0.20 rows=1 width=118) (actual time=0.003..0.003 rows=1 loops=5)             |
|               Index Cond: ((gallery_id)::text = (aw.gallery_id)::text)                                                                         |
|               Filter: ((gallery_title)::text = 'Photography and Media'::text)                                                                  |
| Planning Time: 2.030 ms                                                                                                                        |
| Execution Time: 0.665 ms                                                                                                                       |
 
```sql
Select * from listing_page_view: 
```

| QUERY PLAN                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------ |
| Hash Left Join  (cost=37.78..56.85 rows=180 width=815) (actual time=0.344..0.483 rows=4 loops=1)                               |
|   Hash Cond: ((l.seller_id)::text = (s.user_id)::text)                                                                         |
|   ->  Hash Left Join  (cost=24.86..43.44 rows=180 width=579) (actual time=0.291..0.428 rows=4 loops=1)                         |
|         Hash Cond: ((a.artist_id)::text = (ar.artist_id)::text)                                                                |
|         ->  Hash Right Join  (cost=14.05..32.15 rows=180 width=569) (actual time=0.077..0.211 rows=4 loops=1)                  |
|               Hash Cond: ((a.artwork_id)::text = (l.artwork_id)::text)                                                         |
|               ->  Seq Scan on artwork a  (cost=0.00..17.03 rows=403 width=173) (actual time=0.019..0.088 rows=402 loops=1)     |
|               ->  Hash  (cost=11.80..11.80 rows=180 width=402) (actual time=0.034..0.034 rows=4 loops=1)                       |
|                     Buckets: 1024  Batches: 1  Memory Usage: 9kB                                                               |
|                     ->  Seq Scan on listing l  (cost=0.00..11.80 rows=180 width=402) (actual time=0.023..0.023 rows=4 loops=1) |
|         ->  Hash  (cost=6.47..6.47 rows=347 width=22) (actual time=0.188..0.188 rows=347 loops=1)                              |
|               Buckets: 1024  Batches: 1  Memory Usage: 27kB                                                                    |
|               ->  Seq Scan on artist ar  (cost=0.00..6.47 rows=347 width=22) (actual time=0.013..0.065 rows=347 loops=1)       |
|   ->  Hash  (cost=11.30..11.30 rows=130 width=354) (actual time=0.027..0.027 rows=2 loops=1)                                   |
|         Buckets: 1024  Batches: 1  Memory Usage: 9kB                                                                           |
|         ->  Seq Scan on seller s  (cost=0.00..11.30 rows=130 width=354) (actual time=0.023..0.023 rows=2 loops=1)              |
| Planning Time: 1.764 ms                                                                                                        |
| Execution Time: 0.655 ms                                                                                                       | 