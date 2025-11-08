// Detect phone numbers in text and make them tappable
export const detectPhoneNumbers = (text: string): string => {
  // International phone number pattern
  const phoneRegex = /(\+?\d{1,4}[\s-]?)?(\(?\d{1,4}\)?[\s-]?)?[\d\s-]{7,}/g;
  
  return text.replace(phoneRegex, (match) => {
    const cleanNumber = match.replace(/[\s-()]/g, '');
    // Only replace if it looks like a valid phone number (7+ digits)
    if (cleanNumber.length >= 7) {
      return `<a href="tel:${cleanNumber}" class="phone-link">${match}</a>`;
    }
    return match;
  });
};
