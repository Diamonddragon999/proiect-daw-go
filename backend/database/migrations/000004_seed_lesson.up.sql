INSERT INTO lesson (course_id, title, slug, description, content, order_index, is_published)
SELECT id,
    'README.md',
    'readme-logica-matematica-si-computationala',
    'Descriere de test',
    'Descriere de test pentru cursul Logica Matematica Si Computationala.',
    0,
    1
FROM courses
WHERE slug = 'logica-matematica-si-computationala';
