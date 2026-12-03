// Photos from Unsplash (free to use under the Unsplash License: https://unsplash.com/license).
// Files live in public/images/<name>-<width>.webp. To swap a photo, replace those files and keep the name.
export type Photo = { alt: string; width: number; height: number; widths: number[]; lqip: string; source: string };
export const photos = {
  "hero-plane": {
    "alt": "A passenger plane climbing through pink and blue sunset clouds",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAAAwBACdASoYAA0APu1iqk2ppaQiMAgBMB2JZACdMoACrQ+1x2DsRcCNjcAA/qBvMkIyDW9SIeWTDzecMXRa464z4qCx97TWaATVEZVraJU9z7jndrhPx+zU9rDHWimjfwFRkbkBdwmNkDvMmEUCa6lGxRwAAA==",
    "source": "https://images.unsplash.com/photo-1499063078284-f78f7d89616a"
  },
  "window-wing": {
    "alt": "An aircraft wing seen from a cabin window at sunset",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAADwAwCdASoYAA0APu1orU6ppiSiMAgBMB2JaAC06CG50N+ezqlBVmgAAP7vgtbirQXBtdFwMeKw/zZ7EVEZE7PSIsaypbo+qo/fhybBor/OBoN4RywgAyvw0OUek/lIgVr3YAAAAAA=",
    "source": "https://images.unsplash.com/photo-1507812984078-917a274065be"
  },
  "dubai": {
    "alt": "The Burj Khalifa above the Dubai skyline and highways at golden hour",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAAAQBACdASoYAA0APu1iqU2ppaOiMAgBMB2JQBOiP/wHc/V88wQ5W3tzEAD+7XEwlabkJ213mXvmxx8jOz0UYh+3/1D2wpV5o0q433D0Ft54ErSUnxMnP0DS4O0ezk9cTxppcOBozk7r+llnjbP/a1n4f2cqSZkVDyeCGgAA",
    "source": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
  },
  "london": {
    "alt": "Big Ben and the Houses of Parliament beside Westminster Bridge, London",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAADwAwCdASoYAA0APu1kqU2ppaOiMAgBMB2JZwCo9B8xZDX/HbEgoH4AAP61HUAQnNYKcwTIlD8/jvYvOs3cvmwRFBnVYNZw1gppw2se3k3W5feSSSG9X3jtYWEjeoSks0Piz7l7VBTez+vl+0WM69XiW9d2XvlBTU0FZMBhOjcCd8AA",
    "source": "https://images.unsplash.com/photo-1486299267070-83823f5448dd"
  },
  "toronto": {
    "alt": "The Toronto skyline and CN Tower across Lake Ontario at sunset",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRpYAAABXRUJQVlA4IIoAAAAwBACdASoYAA0APu1iqU2ppaOiMAgBMB2JQBOmUAfs4dCXpSsLD23wofAA/KIxo2aoOV2LWdgm99c72Gyy7dB/TSCqfEtlbxMQdAxH1ixbDumKF1+5/qGaAr/X77HpCZNZnml4VnypgeP87qXHhp7fevsYVd8Fp/TBjB2ItHpM/0ArWCOq58YAAAA=",
    "source": "https://images.unsplash.com/photo-1507992781348-310259076fe0"
  },
  "sydney": {
    "alt": "Sydney Opera House and Circular Quay with ferries on the harbour",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRp4AAABXRUJQVlA4IJIAAACwAwCdASoYAA0APu1iqk2ppaQiMAgBMB2JagC+SCHMouURDHVZQAD+7UTK/BkMA+GA1p+BMVKndr7IY4ccdJ1tlkpAxtQrDlPujoT7edZKlLf4+IweDmx7r3+ENp7ePSw6+eLMJZG1p2X64y4F8tFvz2V8xYH9xDfcC3lFfp1XRaFQ6K3UF2D3dPnLWLnNDiAAAA==",
    "source": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9"
  },
  "new-york": {
    "alt": "The Lower Manhattan skyline at dusk across the East River, New York",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAADwAwCdASoYAA0APu1kq04ppaQiMAgBMB2JQBOj+ABgVjuqXHp74ah0AN1pYKrmR0R2/84z7QrnqpTdsFoa+qzd97ICakWVpBmH1KTgeJ1q43ZaIobu/Nfh7TGIXB+IKqhl76Uzvr2dkjQE+bnkB6txCYzwBmZnrQJgAA==",
    "source": "https://images.unsplash.com/photo-1496588152823-86ff7695e68f"
  },
  "ha-long-bay": {
    "alt": "Boats in a turquoise cove among limestone islands, Ha Long Bay, Vietnam",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRsYAAABXRUJQVlA4ILoAAADwBACdASoYAA0APu1iqU2ppaOiMAgBMB2JbACdMoR3A8ABwRricXCwBJpAG7G108AA/gh+9+lBl4qBhsK59zQLiJkL8KY0ipnLrfVVpedefLJ7Nd0TOM1P9T+V0Re0ED1n/13xZdjEhAaulf+VbVGZwYShiVv1vpXywSzH60tOKodYRaur+vgCQ2PQ+gXfIAt1ncPXA8d4dx472asaK6c5EIv3/CWv+smKjG/eY65o0G/pIM2T2BoAAAA=",
    "source": "https://images.unsplash.com/photo-1643029891412-92f9a81a8c16"
  },
  "taj-mahal": {
    "alt": "The Taj Mahal and its long reflecting pool, Agra, India",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRpoAAABXRUJQVlA4II4AAADwAwCdASoYAA0APu1iqU2ppaQiMAgBMB2JbACdAB5XeI79JHGGAjQYAMqporQyQitHXdzLsU06ZG2PubmTG46BPxF0m8KAah/zQ/otXU8JeLG53bG4DINXGXlut6gbw3uxB1x2W83Z3xf7bqm61j9gG1F1SQbnHhoFuQOFM63VVKjPwy7NbhniZ9qJTwAA",
    "source": "https://images.unsplash.com/photo-1564507592333-c60657eea523"
  },
  "maasai-mara": {
    "alt": "A hot-air balloon above zebras on the Maasai Mara, Kenya",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAABwBACdASoYAA0APu1kqk4ppaQiMAgBMB2JZgCdMoMYLIBz/4CjXamSizc27AD+3ucCsKc8HAcaMOoGUswnWviLZHBYzoHav6uLhmOqn6dWPdud/KEMxssetifnm7z8S/ifAdl3m3dcMuIucLB0Hvyd9EifR1+QWleAAA==",
    "source": "https://images.unsplash.com/photo-1519659528534-7fd733a832a0"
  },
  "maldives": {
    "alt": "Overwater villas curving across a turquoise lagoon in the Maldives",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAADwAwCdASoYAA0APu1iqU2ppaQiMAgBMB2JbACdACDVp/bu+HVdjGkQAP7Epf7tctd68JpgDLysN6twK+fQEyYBrTtUyNeYFFztotLm8n9BFYQLHf9LRVVrL4M8rEt32K4lpgNxZ9pEm5ZT5H/dHpcDbcquO+128vh7VVVQAAA=",
    "source": "https://images.unsplash.com/photo-1573843981267-be1999ff37cd"
  },
  "hoi-an": {
    "alt": "Painted silk lanterns glowing at night in Hoi An, Vietnam",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRsYAAABXRUJQVlA4ILoAAADQBACdASoYAA0APu1iqU2ppaOiMAgBMB2JbACdMoEUXkR+LeSW9xv6GlZZTyK8AAD+9DKnQ70gcY2aJf1JkDiczEqN0Rwe6Z9YmFEYpQQLzEAziem48gQvOcoGkRNsqD5oNS3D0WaeUmBYXCugSvULNB4qKnfUQWm+8mWwEdQagRwfHe2y+q+fWfGFpNRL5UmanfjqFzf4INlN0HxKeR2MN70RGNvei5cgV9Q5SPdaYJtwF30DGyl4AAA=",
    "source": "https://images.unsplash.com/photo-1563354860-799d15199ac3"
  },
  "nairobi": {
    "alt": "The Nairobi city skyline on a clear day",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAQBACdASoYAA0APu1kq04ppaQiMAgBMB2JQBOmUGdACTLKjIBHngWA4AD+UUrOteQzExOfxKwU3+yQAlhjZXagv0jK4QzpTBRW8OsIr0R+ZpdoB4WL0XGLW/HEGcbC9uuG7fnXoWU0SJ543KJqwT5JpDZvmOe03a7iLcFL2C0e2AAA",
    "source": "https://images.unsplash.com/photo-1741991110666-88115e724741"
  },
  "ahmedabad": {
    "alt": "Atal Bridge over the Sabarmati River at sunset, Ahmedabad, Gujarat",
    "width": 1464,
    "height": 823,
    "widths": [
      480,
      800,
      1200,
      1464
    ],
    "lqip": "data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAABQAwCdASoYAA0APu1iqk2ppaQiMAgBMB2JQBUeg2DVmwFIgAD+1KIuhTQoMpELzjINrAPrOBZmi6qcLJfJ4v2GhZxa0dOzkWyPqP4Vr+196/+70RtgxAXRCNWyb+40YHYJ2x05cTBZKkD2nXFDD+DdQVrjAAAA",
    "source": "https://images.unsplash.com/photo-1651408451633-ff492f347ec1"
  }
} satisfies Record<string, Photo>;
export type PhotoName = keyof typeof photos;
