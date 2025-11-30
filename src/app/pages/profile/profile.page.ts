import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  IonContent, 
  IonHeader, 
  IonTitle, 
  IonToolbar, 
  IonButton, 
  IonButtons,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  LoadingController,
  AlertController,
  ActionSheetController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { 
  logOutOutline, 
  cameraOutline, 
  camera, 
  personOutline, 
  mailOutline, 
  calendarOutline 
} from 'ionicons/icons';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [
    IonContent, 
    IonHeader, 
    IonTitle, 
    IonToolbar, 
    IonButton,
    IonButtons,
    IonIcon,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonSpinner,
    CommonModule, 
    FormsModule
  ]
})
export class ProfilePage implements OnInit {
  userProfile: any = null;
  photoUrl: string = '';
  userId: string | null = null;

  constructor(
    private router: Router,
    private loadingCtrl: LoadingController,
    private alertCtrl: AlertController,
    private actionSheetCtrl: ActionSheetController
  ) {
    addIcons({ 
      logOutOutline, 
      cameraOutline, 
      camera, 
      personOutline, 
      mailOutline, 
      calendarOutline 
    });
  }

  async ngOnInit() {
    this.userId = localStorage.getItem('userId');
    
    if (!this.userId) {
      this.router.navigate(['/login']);
      return;
    }

    await this.loadProfile();
    await this.loadPhoto();
  }

  async loadProfile() {
    try {
      const response = await ApiService.getProfile(Number(this.userId));
      this.userProfile = response.data;
    } catch (error: any) {
      const alert = await this.alertCtrl.create({
        header: 'Error',
        message: 'No se pudo cargar el perfil',
        buttons: ['OK']
      });
      await alert.present();
    }
  }

  async loadPhoto() {
    try {
      const response = await ApiService.getPhoto(Number(this.userId));
      if (response.data && response.data.image_base64) {
        this.photoUrl = `data:image/jpeg;base64,${response.data.image_base64}`;
      }
    } catch (error) {
      // No hay foto todavía, es normal
      console.log('No hay foto de perfil');
    }
  }

  async takePhoto() {
    const actionSheet = await this.actionSheetCtrl.create({
      header: 'Seleccionar fuente',
      buttons: [
        {
          text: 'Cámara',
          icon: 'camera',
          handler: () => {
            this.capturePhoto(CameraSource.Camera);
          }
        },
        {
          text: 'Galería',
          icon: 'images',
          handler: () => {
            this.capturePhoto(CameraSource.Photos);
          }
        },
        {
          text: 'Cancelar',
          icon: 'close',
          role: 'cancel'
        }
      ]
    });

    await actionSheet.present();
  }

  async capturePhoto(source: CameraSource) {
    try {
      const image = await Camera.getPhoto({
        quality: 30,  // Calidad baja para cumplir límite de 1MB de Nginx
        allowEditing: true,  // Permitir edición para recortar
        resultType: CameraResultType.Base64,
        source: source,
        width: 500,  // Limitar ancho máximo
        height: 500  // Limitar alto máximo
      });

      if (image.base64String) {
        const loading = await this.loadingCtrl.create({
          message: 'Subiendo foto...',
        });
        await loading.present();

        try {
          console.log('Subiendo foto para usuario:', this.userId);
          console.log('Tamaño de imagen base64:', image.base64String.length);
          
          await ApiService.uploadPhoto(Number(this.userId), image.base64String);
          this.photoUrl = `data:image/jpeg;base64,${image.base64String}`;
          await loading.dismiss();

          const alert = await this.alertCtrl.create({
            header: 'Éxito',
            message: 'Foto actualizada correctamente',
            buttons: ['OK']
          });
          await alert.present();
        } catch (error: any) {
          await loading.dismiss();
          console.error('Error al subir foto:', error);
          console.error('Error response:', error.response);
          
          let errorMsg = 'No se pudo subir la foto';
          if (error.response?.data?.message) {
            errorMsg = error.response.data.message;
          } else if (error.response?.data?.error) {
            errorMsg = error.response.data.error;
          } else if (error.message) {
            errorMsg = error.message;
          }
          
          const alert = await this.alertCtrl.create({
            header: 'Error',
            message: `${errorMsg}\n\nDetalles: ${JSON.stringify(error.response?.data || error.message)}`,
            buttons: ['OK']
          });
          await alert.present();
        }
      }
    } catch (error) {
      console.log('Error al capturar foto:', error);
    }
  }

  async logout() {
    const alert = await this.alertCtrl.create({
      header: 'Cerrar Sesión',
      message: '¿Estás seguro que deseas cerrar sesión?',
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Salir',
          handler: () => {
            localStorage.removeItem('userId');
            this.router.navigate(['/login']);
          }
        }
      ]
    });

    await alert.present();
  }
}
