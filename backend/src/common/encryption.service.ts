import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-cbc';
  private readonly key: Buffer;
  
  constructor(private readonly configService: ConfigService) {
    // Use the encryption key from environment variables
    const encryptionKey = this.configService.get<string>('encryption.key');
    if (!encryptionKey || encryptionKey.length < 32) {
      throw new Error('Encryption key must be at least 32 characters long');
    }
    
    // Create a 32-byte key from the provided key
    this.key = Buffer.from(encryptionKey.slice(0, 32));
  }

  /**
   * Encrypt a value using AES-256-CBC
   * 
   * @param value The value to encrypt
   * @returns The encrypted value as a string
   */
  encrypt(value: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(value, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    // Return IV + encrypted data
    return `${iv.toString('hex')}:${encrypted}`;
  }

  /**
   * Decrypt a value using AES-256-CBC
   * 
   * @param encrypted The encrypted value
   * @returns The decrypted value as a string
   */
  decrypt(encrypted: string): string {
    try {
      const [ivHex, encryptedData] = encrypted.split(':');
      
      const iv = Buffer.from(ivHex, 'hex');
      const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
      
      let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      throw new Error('Failed to decrypt data. The data may be corrupted or the encryption key has changed.');
    }
  }
}