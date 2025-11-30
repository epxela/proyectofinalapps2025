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
  LoadingController,
  AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { personCircleOutline } from 'ionicons/icons';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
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
    CommonModule, 
    FormsModule
  ]
})
export class LoginPage implements OnInit {
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController
  ) {
    addIcons({ personCircleOutline });
  }

  ngOnInit() {}

  async onLogin() {
    if (!this.email || !this.password) {
      this.errorMessage = 'Por favor completa todos los campos';
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Iniciando sesión...',
    });
    await loading.present();

    try {
      console.log('Intentando login con:', { email: this.email });
      const response = await ApiService.login(this.email, this.password);
      console.log('Respuesta del login:', response);
      await loading.dismiss();

      if (response.data && response.data.id) {
        // Guardar el ID del usuario en localStorage
        localStorage.setItem('userId', response.data.id.toString());
        console.log('Usuario guardado con ID:', response.data.id);
        
        // Navegar al perfil
        this.router.navigate(['/profile']);
      }
    } catch (error: any) {
      await loading.dismiss();
      console.error('Error en login:', error);
      console.error('Error response:', error.response);
      
      let errorMsg = 'Error al iniciar sesión';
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

  goToRegister() {
    this.router.navigate(['/register']);
  }
}
