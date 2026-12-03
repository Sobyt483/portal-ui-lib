export interface ViewUrlPlaceholderSources {
  context?: Record<string, unknown>;
  nodeParams?: Record<string, unknown>;
}

const viewUrlPlaceholderPattern = /\{(context|nodeParams)\.([^{}]+)\}/g;

export const resolveViewUrlPlaceholders = (
  viewUrl: string,
  sources: ViewUrlPlaceholderSources,
): string | undefined => {
  let unresolved = false;
  const resolved = viewUrl.replace(
    viewUrlPlaceholderPattern,
    (placeholder, source: keyof ViewUrlPlaceholderSources, path: string) => {
      const key = path.trim();
      const values = sources[source];
      const value =
        values && Object.hasOwn(values, key)
          ? values[key]
          : key
              .split('.')
              .reduce<unknown>(
                (current, segment) =>
                  typeof current === 'object' &&
                  current !== null &&
                  Object.hasOwn(current, segment)
                    ? (current as Record<string, unknown>)[segment]
                    : undefined,
                values,
              );
      if (
        (typeof value === 'string' && value.trim() !== '') ||
        typeof value === 'number' ||
        typeof value === 'boolean'
      ) {
        return String(value);
      }
      unresolved = true;
      return placeholder;
    },
  );
  return unresolved ? undefined : resolved;
};
