export const QUERY_PRODUCTS = `
  query Products($search: String, $cat: [String], $first: Int!, $after: String) {
    products(
      where: {
        search: $search
        categoryIn: $cat
        visibility: VISIBLE
        status: PUBLISH
      }
      first: $first
      after: $after
    ) {
      nodes {
        slug
        name
        image { sourceUrl altText }
      }
      pageInfo { hasNextPage endCursor }
    }
  }
`;

export const QUERY_CATEGORIES = `
  query Categories {
    productCategories(first: 100, where: { hideEmpty: true }) {
      nodes {
        id
        name
        slug
      }
    }
  }
`;