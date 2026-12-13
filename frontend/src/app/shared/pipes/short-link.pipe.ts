import { Pipe, PipeTransform } from '@angular/core';

/**
 * Turns a long URL into something short and readable:
 *   https://www.google.com/maps/place/City+Care+Hospital/@23.03,72.5,17z/data=!3m1...
 *   -> google.com/maps/place/City Care Hospital…
 */
@Pipe({ name: 'shortLink' })
export class ShortLinkPipe implements PipeTransform {
  transform(url: string | null | undefined, maxLength = 40): string {
    if (!url) return '';
    try {
      const u = new URL(url);
      const host = u.hostname.replace(/^www\./, '');
      const path = decodeURIComponent(u.pathname).replace(/\+/g, ' ').replace(/\/$/, '');
      const text = host + path;
      return text.length > maxLength ? text.slice(0, maxLength).trimEnd() + '…' : text;
    } catch {
      return url.length > maxLength ? url.slice(0, maxLength) + '…' : url;
    }
  }
}
