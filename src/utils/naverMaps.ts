/** Build a Naver Maps search URL from a Korean place name and optional Korean address. */
export const getNaverMapUrl = (nameKR: string, addressKR?: string) => {
  const searchText = [nameKR, addressKR].filter((part) => part?.trim()).join(' ');
  return `https://map.naver.com/v5/search/${encodeURIComponent(searchText)}`;
};
