export type CartItem = {
  id: string;
  title: string;
  price: number;
  image_url: string;
  artisan?: string;
  quantity: number;
};

const SAMPLE_IMAGES = {
  stole:
    'https://lh3.googleusercontent.com/aida/ALJJyrBiVTYk_1nXjrrwKBwDm4fs9sMml0yZWZ-9QXn2vBgoxa2NY6v9RBB6rirco1qX5j6qfChnnr69DhgOdBjunWgaJ2BHGPnlSCx6dTDtjmPGmlvD1CdWOPF2v1K-WvRaiCbbiSZk0O570RiAbWFIBs922HvWlv3c35t1tlAtOOqq-GbTGIkzVr8PiZQ8OMcd4XMjO0NipLTI5HGlt2zgBhKEMX60yl7iEkbsqvXAZ3efXN4w7WWG3YQ1MxiOUDo',
  elephant:
    'https://lh3.googleusercontent.com/aida/ALJJyrAwJkopkSV-I8aBl-cxSsoLyJdiTaf2SK0C_SN5xpyQ4lfEkv_Md4f9J2yX_aXEyDdK7G7akTSp6I5sl7J5eRRoCwiHrt0BC17-B8KP0ryjP61f2I22aGz09_dThCsVs0DbsdrGFfUcdtXSeg3fwaiTRrC8d58X5KC-CKOUEgw9EfWoAQZ9Kx66hc0gtCVN0Wwv3yz-KpCVvyRasIDnNXBSCqFp3vzmwjEtbzbLCVGrS6X9vCMhEUZgIA',
};

const DEFAULT_CART: CartItem[] = [
  {
    id: 'sample-1',
    title: 'Banarasi Silk Stole',
    price: 1400,
    image_url: SAMPLE_IMAGES.stole,
    artisan: 'Lakshmi Devi',
    quantity: 1,
  },
  {
    id: 'sample-2',
    title: 'Kondapalli Toy Elephant',
    price: 650,
    image_url: SAMPLE_IMAGES.elephant,
    artisan: 'Ramesh Rao',
    quantity: 1,
  },
];

export function getCartItems(): CartItem[] {
  return DEFAULT_CART;
}
