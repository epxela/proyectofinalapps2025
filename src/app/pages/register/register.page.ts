import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonInput, 
  IonButton, 
  IonItem, 
  IonIcon,
  IonText,
  IonButtons,
  IonBackButton,
  LoadingController,
  AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personAddOutline } from 'ionicons/icons';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonInput, 
    IonButton, 
    IonItem,
    IonIcon,
    IonText,
    IonButtons,
    IonBackButton,
    CommonModule, 
    FormsModule
  ]
})
export class RegisterPage implements OnInit {
  name: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string = '';

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) {
    addIcons({ personAddOutline });
  }

  ngOnInit() {}

  async onRegister() {
    // Validaciones
    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.errorMessage = 'Por favor completa todos los campos';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'La contraseña debe tener al menos 6 caracteres';
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Creando cuenta...',
    });
    await loading.present();

    try {
      const userData = {
        name: this.name,
        email: this.email,
        password: this.password
      };

      console.log('Enviando datos de registro:', userData);
      const response = await ApiService.register(userData);
      console.log('Respuesta del servidor:', response);
      await loading.dismiss();

      const alert = await this.alertCtrl.create({
        header: 'Éxito',
        message: 'Cuenta creada exitosamente. Por favor inicia sesión.',
        buttons: ['OK']
      });
      await alert.present();

      // Navegar al login
      this.router.navigate(['/login']);
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error completo:', error);
      console.error('Error response:', error.response);
      
      let errorMsg = 'Error al crear la cuenta';
      if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      } else if (error.message) {
        errorMsg = error.message;
      }
      
      this.errorMessage = errorMsg;
      
      const alert = await this.alertCtrl.create({
        header: 'Error',
        message: `${errorMsg}\n\nDetalles: ${JSON.stringify(error.response?.data || error.message)}`,
        buttons: ['OK']
      });
      await alert.present();
    }
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
}
