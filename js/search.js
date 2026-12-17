export function searchProducts(products, searchTerm) {
  const term = searchTerm.trim().toLocaleLowerCase();
  if (!term) return products;
  return products.filter(product =>
    [product.name,product.category,product.location,product.breed,product.type]
      .filter(Boolean).some(value => String(value).toLocaleLowerCase().includes(term))
  );
}
